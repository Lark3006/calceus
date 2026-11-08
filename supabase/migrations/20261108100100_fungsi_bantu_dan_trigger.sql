-- Calceus - Migrasi 1B: fungsi bantu, trigger pengaman, seed izin
begin;

-- updated_at otomatis
create function private.set_updated_at() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger trg_products_updated_at before update on public.products
  for each row execute function private.set_updated_at();
create trigger trg_sales_transactions_updated_at before update on public.sales_transactions
  for each row execute function private.set_updated_at();

-- Buku besar stok bersifat append-only
create function private.prevent_modification() returns trigger
language plpgsql set search_path = ''
as $$
begin
  raise exception 'Tabel % bersifat append-only: data tidak boleh diubah atau dihapus', tg_table_name;
end;
$$;

create trigger trg_stock_movements_append_only before update or delete on public.stock_movements
  for each row execute function private.prevent_modification();

-- Lapis kedua: klien (anon/authenticated) tidak boleh mengubah stok langsung.
-- Fungsi SECURITY DEFINER berjalan sebagai pemilik, jadi tidak terkena blokir ini.
create function private.guard_variant_stock() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' and new.stock_quantity <> 0 then
      raise exception 'Stok awal varian harus 0; stok hanya berubah lewat fungsi database';
    elsif tg_op = 'UPDATE' and new.stock_quantity is distinct from old.stock_quantity then
      raise exception 'stock_quantity tidak boleh diubah langsung; gunakan fungsi database';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_product_variants_guard_stock before insert or update on public.product_variants
  for each row execute function private.guard_variant_stock();

-- Fungsi bantu untuk RLS (SECURITY DEFINER + search_path tetap, agar tidak rekursif)
create function private.is_active_user() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active
  );
$$;

create function private.is_owner() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active and p.role = 'owner'
  );
$$;

-- Owner: selalu true. Pegawai: hanya jika izin diberikan; izin 'users' tidak pernah berlaku untuk pegawai.
create function private.has_permission(p_key text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active
      and (
        p.role = 'owner'
        or (
          p.role = 'employee' and p_key <> 'users'
          and exists (
            select 1 from public.employee_permissions ep
            join public.permissions pm on pm.id = ep.permission_id
            where ep.employee_id = p.id and pm.permission_key = p_key
          )
        )
      )
  );
$$;

-- Validasi pemberian izin: hanya ke pegawai, 'users' ditolak, granted_by tidak bisa dipalsukan
create function private.validate_employee_permission() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_role text;
  v_key text;
begin
  select role into v_role from public.profiles where id = new.employee_id;
  if v_role is distinct from 'employee' then
    raise exception 'Izin hanya dapat diberikan kepada akun pegawai';
  end if;

  select permission_key into v_key from public.permissions where id = new.permission_id;
  if v_key = 'users' then
    raise exception 'Izin users khusus Owner dan tidak boleh diberikan kepada pegawai';
  end if;

  if auth.uid() is not null then
    new.granted_by := auth.uid();
  end if;
  return new;
end;
$$;

create trigger trg_employee_permissions_validate before insert on public.employee_permissions
  for each row execute function private.validate_employee_permission();

-- Seed izin awal
insert into public.permissions (permission_key, permission_name, description) values
  ('dashboard', 'Dashboard', 'Melihat ringkasan penjualan dan stok'),
  ('products', 'Data Produk', 'Mengelola produk dan varian'),
  ('inventory', 'Manajemen Stok', 'Melihat dan menyesuaikan stok'),
  ('goods_in', 'Barang Masuk', 'Mencatat penerimaan barang'),
  ('sales', 'Transaksi Penjualan', 'Membuat dan mengedit transaksi'),
  ('reports', 'Laporan Penjualan', 'Melihat laporan penjualan'),
  ('users', 'Manajemen Pengguna', 'Khusus Owner')
on conflict (permission_key) do nothing;

commit;