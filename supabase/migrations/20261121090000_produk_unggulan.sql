-- Calceus - Migrasi 3d: produk unggulan yang dipilih manual oleh Owner
begin;

alter table public.products add column featured_at timestamptz;

create or replace view public.catalog_products with (security_barrier = true) as
select
  p.id,
  p.product_name,
  p.description,
  p.sale_price,
  p.image_url,
  c.category_name,
  b.brand_name,
  exists (
    select 1 from public.product_variants v
    where v.product_id = p.id and v.stock_quantity > 0
  ) as in_stock,
  p.created_at,
  p.featured_at
from public.products p
left join public.categories c on c.id = p.category_id
left join public.brands b on b.id = p.brand_id
where p.is_active;

commit;