-- Calceus - Migrasi 2a (1/2): hak akses dan policy produk, kategori, merek, varian
begin;

-- Pemeriksa izin: Owner aktif selalu lolos; pegawai aktif lolos jika punya salah satu izin
-- (izin 'users' tidak pernah dihitung untuk pegawai)
create function private.has_any_permission(p_keys text[]) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_active
      and (
        p.role = 'owner'
        or (
          p.role = 'employee'
          and exists (
            select 1 from public.employee_permissions ep
            join public.permissions pm on pm.id = ep.permission_id
            where ep.employee_id = p.id
              and pm.permission_key = any (p_keys)
              and pm.permission_key <> 'users'
          )
        )
      )
  );
$$;

revoke all on function private.has_any_permission(text[]) from public, anon, authenticated;
grant execute on function private.has_any_permission(text[]) to authenticated;

-- Hak tabel. Kolom stok dan penanda waktu sengaja tidak diberi hak tulis.
grant select on public.categories, public.brands, public.products, public.product_variants
  to authenticated;
grant insert, update, delete on public.categories, public.brands to authenticated;

grant
  insert (category_id, brand_id, product_name, description, sale_price, image_url, is_active),
  update (category_id, brand_id, product_name, description, sale_price, image_url, is_active)
  on public.products to authenticated;

grant
  insert (product_id, size, color, minimum_stock),
  update (size, color, minimum_stock)
  on public.product_variants to authenticated;
grant delete on public.product_variants to authenticated;

-- categories
create policy categories_select on public.categories for select to authenticated
  using ((select private.has_any_permission(array['products','inventory','goods_in','sales','reports','dashboard'])));
create policy categories_insert on public.categories for insert to authenticated
  with check ((select private.has_permission('products')));
create policy categories_update on public.categories for update to authenticated
  using ((select private.has_permission('products')))
  with check ((select private.has_permission('products')));
create policy categories_delete on public.categories for delete to authenticated
  using ((select private.has_permission('products')));

-- brands
create policy brands_select on public.brands for select to authenticated
  using ((select private.has_any_permission(array['products','inventory','goods_in','sales','reports','dashboard'])));
create policy brands_insert on public.brands for insert to authenticated
  with check ((select private.has_permission('products')));
create policy brands_update on public.brands for update to authenticated
  using ((select private.has_permission('products')))
  with check ((select private.has_permission('products')));
create policy brands_delete on public.brands for delete to authenticated
  using ((select private.has_permission('products')));

-- products (tanpa policy delete: produk dinonaktifkan, tidak dihapus)
create policy products_select on public.products for select to authenticated
  using ((select private.has_any_permission(array['products','inventory','goods_in','sales','reports','dashboard'])));
create policy products_insert on public.products for insert to authenticated
  with check ((select private.has_permission('products')));
create policy products_update on public.products for update to authenticated
  using ((select private.has_permission('products')))
  with check ((select private.has_permission('products')));

-- product_variants
create policy product_variants_select on public.product_variants for select to authenticated
  using ((select private.has_any_permission(array['products','inventory','goods_in','sales','reports','dashboard'])));
create policy product_variants_insert on public.product_variants for insert to authenticated
  with check ((select private.has_permission('products')));
create policy product_variants_update on public.product_variants for update to authenticated
  using ((select private.has_permission('products')))
  with check ((select private.has_permission('products')));
create policy product_variants_delete on public.product_variants for delete to authenticated
  using ((select private.has_permission('products')));

commit;