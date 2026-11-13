-- Calceus - Migrasi 2b: barang masuk dan penyesuaian stok
begin;

-- Hak tabel: riwayat hanya bisa dibaca; penulisan hanya lewat fungsi database
grant select on public.goods_receipts, public.goods_receipt_items, public.stock_movements to authenticated;

-- Pemasok dikelola oleh izin goods_in
grant select on public.suppliers to authenticated;
grant insert (supplier_name, contact, address), update (supplier_name, contact, address)
  on public.suppliers to authenticated;
grant delete on public.suppliers to authenticated;

create policy suppliers_select on public.suppliers for select to authenticated
  using ((select private.has_permission('goods_in')));
create policy suppliers_insert on public.suppliers for insert to authenticated
  with check ((select private.has_permission('goods_in')));
create policy suppliers_update on public.suppliers for update to authenticated
  using ((select private.has_permission('goods_in')))
  with check ((select private.has_permission('goods_in')));
create policy suppliers_delete on public.suppliers for delete to authenticated
  using ((select private.has_permission('goods_in')));

-- Riwayat: baca saja
create policy goods_receipts_select on public.goods_receipts for select to authenticated
  using ((select private.has_any_permission(array['goods_in','inventory','reports'])));
create policy goods_receipt_items_select on public.goods_receipt_items for select to authenticated
  using ((select private.has_any_permission(array['goods_in','inventory','reports'])));
create policy stock_movements_select on public.stock_movements for select to authenticated
  using ((select private.has_any_permission(array['goods_in','inventory','reports'])));

-- Barang masuk: penerimaan, item, penambahan stok, dan riwayat 'in' dalam satu transaksi
create function public.create_goods_receipt(
  p_supplier_id uuid,
  p_receipt_date timestamptz,
  p_notes text,
  p_items jsonb
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_receipt_id uuid;
  v_item_id uuid;
  v_item record;
begin
  if not private.has_permission('goods_in') then
    raise exception 'Anda tidak memiliki izin mencatat barang masuk' using errcode = '42501';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Daftar barang masuk tidak boleh kosong' using errcode = '22023';
  end if;
  if jsonb_array_length(p_items) > 200 then
    raise exception 'Satu penerimaan maksimal 200 baris' using errcode = '22023';
  end if;
  if p_receipt_date is not null and p_receipt_date > now() + interval '1 day' then
    raise exception 'Tanggal penerimaan tidak boleh lebih dari 1 hari ke depan' using errcode = '22023';
  end if;

  for v_item in
    select x.variant_id, x.quantity
    from jsonb_to_recordset(p_items) as x(variant_id uuid, quantity integer)
  loop
    if v_item.variant_id is null then
      raise exception 'Setiap baris harus memiliki varian' using errcode = '22023';
    end if;
    if v_item.quantity is null or v_item.quantity < 1 or v_item.quantity > 100000 then
      raise exception 'Jumlah per baris harus antara 1 dan 100000' using errcode = '22023';
    end if;
  end loop;

  if (select count(*) from jsonb_to_recordset(p_items) as x(variant_id uuid))
     <> (select count(distinct x.variant_id) from jsonb_to_recordset(p_items) as x(variant_id uuid)) then
    raise exception 'Satu varian hanya boleh muncul sekali dalam satu penerimaan' using errcode = '22023';
  end if;

  insert into public.goods_receipts (supplier_id, received_by, receipt_date, notes)
  values (p_supplier_id, v_uid, coalesce(p_receipt_date, now()), nullif(btrim(p_notes), ''))
  returning id into v_receipt_id;

  -- Urut berdasarkan varian agar penguncian baris konsisten dan tidak saling menunggu
  for v_item in
    select x.variant_id, x.quantity
    from jsonb_to_recordset(p_items) as x(variant_id uuid, quantity integer)
    order by x.variant_id
  loop
    insert into public.goods_receipt_items (receipt_id, variant_id, quantity)
    values (v_receipt_id, v_item.variant_id, v_item.quantity)
    returning id into v_item_id;

    update public.product_variants
       set stock_quantity = stock_quantity + v_item.quantity
     where id = v_item.variant_id;

    insert into public.stock_movements (variant_id, movement_type, quantity, goods_receipt_item_id, created_by)
    values (v_item.variant_id, 'in', v_item.quantity, v_item_id, v_uid);
  end loop;

  return v_receipt_id;
end;
$$;

-- Penyesuaian stok (hasil hitung fisik): selisih dihitung di server setelah baris dikunci
create function public.adjust_stock(
  p_variant_id uuid,
  p_new_quantity integer,
  p_reason text
) returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_old integer;
  v_delta integer;
  v_alasan text := btrim(coalesce(p_reason, ''));
begin
  if not private.has_permission('inventory') then
    raise exception 'Anda tidak memiliki izin menyesuaikan stok' using errcode = '42501';
  end if;
  if p_new_quantity is null or p_new_quantity < 0 or p_new_quantity > 1000000 then
    raise exception 'Stok akhir harus antara 0 dan 1000000' using errcode = '22023';
  end if;
  if v_alasan = '' then
    raise exception 'Alasan penyesuaian wajib diisi' using errcode = '22023';
  end if;
  if length(v_alasan) > 500 then
    raise exception 'Alasan penyesuaian maksimal 500 karakter' using errcode = '22023';
  end if;

  select stock_quantity into v_old
    from public.product_variants
   where id = p_variant_id
   for update;

  if not found then
    raise exception 'Varian tidak ditemukan' using errcode = 'P0002';
  end if;

  v_delta := p_new_quantity - v_old;
  if v_delta = 0 then
    raise exception 'Stok sudah bernilai tersebut, tidak ada yang perlu disesuaikan' using errcode = '22023';
  end if;

  update public.product_variants set stock_quantity = p_new_quantity where id = p_variant_id;

  insert into public.stock_movements (variant_id, movement_type, quantity, notes, created_by)
  values (p_variant_id, 'adjustment', v_delta, v_alasan, v_uid);

  return p_new_quantity;
end;
$$;

-- Hanya pengguna login yang boleh memanggil; pemeriksaan izin ada di dalam fungsi
revoke all on function public.create_goods_receipt(uuid, timestamptz, text, jsonb) from public, anon, authenticated;
grant execute on function public.create_goods_receipt(uuid, timestamptz, text, jsonb) to authenticated;
revoke all on function public.adjust_stock(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.adjust_stock(uuid, integer, text) to authenticated;

commit;