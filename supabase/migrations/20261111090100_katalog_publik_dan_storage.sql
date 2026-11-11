-- Calceus - Migrasi 2a (2/2): katalog publik (view aman) dan Storage gambar produk
begin;

-- Katalog publik: hanya kolom aman dan hanya produk aktif.
-- View berjalan dengan hak pemilik (disengaja) agar pengunjung tidak perlu hak ke tabel dasar.
create view public.catalog_products with (security_barrier = true) as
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
  ) as in_stock
from public.products p
left join public.categories c on c.id = p.category_id
left join public.brands b on b.id = p.brand_id
where p.is_active;

create view public.catalog_variants with (security_barrier = true) as
select
  v.id,
  v.product_id,
  v.size,
  v.color,
  (v.stock_quantity > 0) as in_stock
from public.product_variants v
join public.products p on p.id = v.product_id
where p.is_active;

revoke all on public.catalog_products, public.catalog_variants from anon, authenticated;
grant select on public.catalog_products, public.catalog_variants to anon, authenticated;

-- Storage: bucket publik untuk dibaca, tulis hanya untuk izin products
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy product_images_select on storage.objects for select to authenticated
  using (bucket_id = 'product-images' and (select private.has_permission('products')));
create policy product_images_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (select private.has_permission('products')));
create policy product_images_update on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and (select private.has_permission('products')))
  with check (bucket_id = 'product-images' and (select private.has_permission('products')));
create policy product_images_delete on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (select private.has_permission('products')));

commit;