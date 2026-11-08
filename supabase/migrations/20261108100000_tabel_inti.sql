-- Calceus - Migrasi 1A: tabel inti (13 tabel) + constraint + indeks
begin;

create schema if not exists private;

-- Penomoran: sequence menjamin tidak ada tabrakan saat penyimpanan bersamaan
create sequence private.transaction_number_seq;
create sequence private.receipt_number_seq;

create function private.next_transaction_number() returns text
language sql volatile set search_path = ''
as $$
  select 'TRX-' || to_char(now() at time zone 'Asia/Jakarta', 'YYYYMMDD')
         || '-' || lpad(nextval('private.transaction_number_seq')::text, 6, '0')
$$;

create function private.next_receipt_number() returns text
language sql volatile set search_path = ''
as $$
  select 'GR-' || to_char(now() at time zone 'Asia/Jakarta', 'YYYYMMDD')
         || '-' || lpad(nextval('private.receipt_number_seq')::text, 6, '0')
$$;

-- A. Pengguna dan akses
create table public.profiles (
  id uuid primary key references auth.users (id) on delete restrict,
  full_name text not null check (length(btrim(full_name)) > 0),
  role text not null check (role in ('owner', 'employee')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.permissions (
  id uuid primary key default gen_random_uuid(),
  permission_key text not null unique,
  permission_name text not null,
  description text
);

create table public.employee_permissions (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.profiles (id) on delete cascade,
  permission_id uuid not null references public.permissions (id) on delete cascade,
  granted_by uuid references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint uq_employee_permission unique (employee_id, permission_id)
);

-- B. Produk
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  category_name text not null unique,
  created_at timestamptz not null default now()
);

create table public.brands (
  id uuid primary key default gen_random_uuid(),
  brand_name text not null unique,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id) on delete restrict,
  brand_id uuid references public.brands (id) on delete restrict,
  product_name text not null check (length(btrim(product_name)) > 0),
  description text,
  sale_price numeric(12,2) not null check (sale_price >= 0),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete restrict,
  size text not null check (length(btrim(size)) > 0),
  color text not null check (length(btrim(color)) > 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  minimum_stock integer not null default 0 check (minimum_stock >= 0),
  created_at timestamptz not null default now(),
  constraint uq_variant unique (product_id, size, color)
);

-- C. Persediaan
create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  supplier_name text not null check (length(btrim(supplier_name)) > 0),
  contact text,
  address text,
  created_at timestamptz not null default now()
);

create table public.goods_receipts (
  id uuid primary key default gen_random_uuid(),
  receipt_number text not null unique default private.next_receipt_number(),
  supplier_id uuid references public.suppliers (id) on delete restrict,
  received_by uuid not null references public.profiles (id) on delete restrict,
  receipt_date timestamptz not null default now(),
  notes text,
  created_at timestamptz not null default now()
);

create table public.goods_receipt_items (
  id uuid primary key default gen_random_uuid(),
  receipt_id uuid not null references public.goods_receipts (id) on delete restrict,
  variant_id uuid not null references public.product_variants (id) on delete restrict,
  quantity integer not null check (quantity > 0)
);

-- D. Penjualan (dibuat sebelum stock_movements agar tidak ada ketergantungan melingkar)
create table public.sales_transactions (
  id uuid primary key default gen_random_uuid(),
  transaction_number text not null unique default private.next_transaction_number(),
  transaction_date timestamptz not null default now(),
  payment_method text not null check (payment_method in ('cash', 'bank_transfer', 'qris')),
  total_amount numeric(12,2) not null check (total_amount >= 0),
  status text not null default 'completed' check (status in ('completed', 'cancelled')),
  created_by uuid not null references public.profiles (id) on delete restrict,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.transaction_items (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references public.sales_transactions (id) on delete restrict,
  variant_id uuid not null references public.product_variants (id) on delete restrict,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  subtotal numeric(12,2) not null check (subtotal >= 0),
  constraint uq_transaction_variant unique (transaction_id, variant_id),
  constraint chk_subtotal check (subtotal = quantity * unit_price)
);

-- Buku besar stok
create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants (id) on delete restrict,
  movement_type text not null check (movement_type in ('in', 'sale', 'adjustment', 'reversal')),
  quantity integer not null,
  goods_receipt_item_id uuid references public.goods_receipt_items (id) on delete restrict,
  transaction_id uuid references public.sales_transactions (id) on delete restrict,
  reversal_of_id uuid references public.stock_movements (id) on delete restrict,
  notes text,
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint chk_movement_sign check (
    (movement_type = 'in' and quantity > 0)
    or (movement_type = 'sale' and quantity < 0)
    or (movement_type in ('adjustment', 'reversal') and quantity <> 0)
  ),
  constraint chk_movement_in_source check (movement_type <> 'in' or goods_receipt_item_id is not null),
  constraint chk_movement_receipt_only_for_in check (goods_receipt_item_id is null or movement_type = 'in'),
  constraint chk_movement_sale_source check (movement_type <> 'sale' or transaction_id is not null),
  constraint chk_movement_reversal check ((movement_type = 'reversal') = (reversal_of_id is not null)),
  constraint chk_movement_adjustment_notes check (
    movement_type <> 'adjustment' or length(btrim(coalesce(notes, ''))) > 0
  )
);

-- Indeks
create index idx_employee_permissions_permission on public.employee_permissions (permission_id);
create index idx_products_category on public.products (category_id);
create index idx_products_brand on public.products (brand_id);
create index idx_goods_receipts_supplier on public.goods_receipts (supplier_id);
create index idx_goods_receipts_received_by on public.goods_receipts (received_by);
create index idx_goods_receipts_date on public.goods_receipts (receipt_date desc);
create index idx_goods_receipt_items_receipt on public.goods_receipt_items (receipt_id);
create index idx_goods_receipt_items_variant on public.goods_receipt_items (variant_id);
create index idx_sales_status_date on public.sales_transactions (status, transaction_date desc);
create index idx_sales_created_by on public.sales_transactions (created_by);
create index idx_transaction_items_variant on public.transaction_items (variant_id);
create index idx_stock_movements_variant_date on public.stock_movements (variant_id, created_at desc);
create index idx_stock_movements_transaction on public.stock_movements (transaction_id) where transaction_id is not null;
create index idx_stock_movements_created_by on public.stock_movements (created_by);

-- Satu movement hanya boleh dibalik sekali (partial unique index)
create unique index uq_stock_movements_reversal_of
  on public.stock_movements (reversal_of_id) where reversal_of_id is not null;

-- Satu item penerimaan hanya menghasilkan satu movement 'in'
create unique index uq_stock_movements_receipt_item
  on public.stock_movements (goods_receipt_item_id) where goods_receipt_item_id is not null;

commit;