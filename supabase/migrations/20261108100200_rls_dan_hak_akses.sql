-- Calceus - Migrasi 1C: RLS aktif di semua tabel + hak akses minimum
begin;

alter table public.profiles enable row level security;
alter table public.permissions enable row level security;
alter table public.employee_permissions enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.suppliers enable row level security;
alter table public.goods_receipts enable row level security;
alter table public.goods_receipt_items enable row level security;
alter table public.stock_movements enable row level security;
alter table public.sales_transactions enable row level security;
alter table public.transaction_items enable row level security;

-- Cabut semua hak bawaan; tabel yang belum diberi policy tertutup total sampai Migrasi 2
revoke all on all tables in schema public from anon, authenticated;

-- Fungsi bantu hanya untuk pengguna login
revoke all on all functions in schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.is_active_user() to authenticated;
grant execute on function private.is_owner() to authenticated;
grant execute on function private.has_permission(text) to authenticated;

-- profiles: baca profil sendiri, Owner membaca semua.
-- Tidak ada policy INSERT/UPDATE/DELETE: perubahan lewat Edge Function atau RPC (Migrasi 2).
grant select on public.profiles to authenticated;
create policy profiles_select on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select private.is_owner()));

-- permissions: daftar izin dapat dibaca pengguna aktif; tidak bisa diubah klien
grant select on public.permissions to authenticated;
create policy permissions_select on public.permissions
  for select to authenticated
  using ((select private.is_active_user()));

-- employee_permissions: pegawai membaca izin miliknya, Owner membaca semua; hanya Owner memberi/mencabut
grant select, insert, delete on public.employee_permissions to authenticated;
create policy employee_permissions_select on public.employee_permissions
  for select to authenticated
  using (employee_id = (select auth.uid()) or (select private.is_owner()));
create policy employee_permissions_insert on public.employee_permissions
  for insert to authenticated
  with check ((select private.is_owner()));
create policy employee_permissions_delete on public.employee_permissions
  for delete to authenticated
  using ((select private.is_owner()));

commit;