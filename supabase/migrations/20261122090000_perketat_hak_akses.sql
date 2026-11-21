-- Calceus - Migrasi 4a: memperketat hak akses pegawai
-- 1) Pegawai hanya boleh mengedit transaksi buatannya sendiri pada hari yang sama (WIB). Owner bebas.
-- 2) Produk unggulan hanya boleh diatur Owner, maksimal 4 produk aktif.
begin;

-- 1. Fungsi edit_sale lama dipindah ke schema private sebagai inti, lalu dibungkus pengecekan baru
alter function public.edit_sale(uuid, text, jsonb) set schema private;
alter function private.edit_sale(uuid, text, jsonb) rename to edit_sale_inti;
revoke all on function private.edit_sale_inti(uuid, text, jsonb) from public, anon, authenticated;

create function public.edit_sale(p_transaction_id uuid, p_notes text, p_items jsonb)
returns numeric
language plpgsql security definer set search_path = ''
as $$
declare
  v_pembuat uuid;
  v_tanggal timestamptz;
begin
  if not private.has_permission('sales') then
    raise exception 'Anda tidak memiliki izin mengedit transaksi' using errcode = '42501';
  end if;

  if not private.is_owner() then
    select created_by, transaction_date
      into v_pembuat, v_tanggal
      from public.sales_transactions
     where id = p_transaction_id;
    if not found then
      raise exception 'Transaksi tidak ditemukan' using errcode = 'P0002';
    end if;
    if v_pembuat <> (select auth.uid())
       or (v_tanggal at time zone 'Asia/Jakarta')::date <> (now() at time zone 'Asia/Jakarta')::date then
      raise exception 'Pegawai hanya dapat mengedit transaksi miliknya sendiri pada hari yang sama'
        using errcode = '42501';
    end if;
  end if;

  return private.edit_sale_inti(p_transaction_id, p_notes, p_items);
end;
$$;

revoke all on function public.edit_sale(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.edit_sale(uuid, text, jsonb) to authenticated;

-- 2. Penjaga produk unggulan: hanya Owner, maksimal 4 produk aktif
-- Kolom featured_at belum pernah diberi hak tulis sejak Migrasi 3d, sehingga centang "unggulan" selalu ditolak.
-- Hak tulis dibuka di sini; siapa yang boleh mengubahnya dijaga trigger di bawah.
grant insert (featured_at), update (featured_at) on public.products to authenticated;

create function private.jaga_produk_unggulan() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_lama timestamptz := case when tg_op = 'UPDATE' then old.featured_at else null end;
begin
  if new.featured_at is distinct from v_lama then
    -- auth.uid() kosong berarti perubahan dari SQL Editor/server, bukan dari aplikasi
    if (select auth.uid()) is not null and not private.is_owner() then
      raise exception 'Hanya Owner yang boleh mengatur produk unggulan' using errcode = '42501';
    end if;
    if new.featured_at is not null and (
      select count(*) from public.products
       where featured_at is not null and is_active and id <> new.id
    ) >= 4 then
      raise exception 'Produk unggulan maksimal 4. Lepas salah satu produk unggulan lain terlebih dahulu.'
        using errcode = '22023';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function private.jaga_produk_unggulan() from public, anon, authenticated;

create trigger produk_unggulan_jaga
  before insert or update of featured_at on public.products
  for each row execute function private.jaga_produk_unggulan();

commit;