-- Calceus - Migrasi 4b: info toko yang bisa diubah Owner dari dashboard (halaman Pengaturan)
-- Hanya satu baris (id = 1). Dibaca publik untuk website, diubah hanya oleh Owner.
begin;

create table public.store_settings (
  id smallint primary key default 1 check (id = 1),
  address text not null default '' check (length(address) <= 300),
  phone text not null default '' check (length(phone) <= 30),
  email text not null default '' check (length(email) <= 120),
  opening_hours text not null default '' check (length(opening_hours) <= 120),
  social_links jsonb not null default '[]'::jsonb
    check (jsonb_typeof(social_links) = 'array' and jsonb_array_length(social_links) <= 6),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null
);

insert into public.store_settings (id) values (1);

alter table public.store_settings enable row level security;

grant select on public.store_settings to anon, authenticated;
grant update (address, phone, email, opening_hours, social_links) on public.store_settings to authenticated;

create policy store_settings_select on public.store_settings
  for select to anon, authenticated
  using (true);

create policy store_settings_update on public.store_settings
  for update to authenticated
  using ((select private.is_owner()))
  with check ((select private.is_owner()));

-- Catat siapa dan kapan terakhir mengubah
create function private.catat_ubah_pengaturan() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := (select auth.uid());
  return new;
end;
$$;

create trigger store_settings_catat
  before update on public.store_settings
  for each row execute function private.catat_ubah_pengaturan();

commit;