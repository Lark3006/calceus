-- Calceus - Migrasi 2c: penjualan (buat, edit, batalkan)
begin;

-- Riwayat penjualan hanya bisa dibaca; penulisan hanya lewat fungsi database
grant select on public.sales_transactions, public.transaction_items to authenticated;

create policy sales_transactions_select on public.sales_transactions for select to authenticated
  using ((select private.has_any_permission(array['sales','reports','dashboard'])));
create policy transaction_items_select on public.transaction_items for select to authenticated
  using ((select private.has_any_permission(array['sales','reports','dashboard'])));

-- Validasi isi keranjang (dipakai buat dan edit)
create function private.pastikan_item_penjualan(p_items jsonb) returns void
language plpgsql set search_path = ''
as $$
declare
  v_item record;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Keranjang tidak boleh kosong' using errcode = '22023';
  end if;
  if jsonb_array_length(p_items) > 100 then
    raise exception 'Satu transaksi maksimal 100 baris' using errcode = '22023';
  end if;

  for v_item in
    select x.variant_id, x.quantity
    from jsonb_to_recordset(p_items) as x(variant_id uuid, quantity integer)
  loop
    if v_item.variant_id is null then
      raise exception 'Setiap baris harus memiliki varian' using errcode = '22023';
    end if;
    if v_item.quantity is null or v_item.quantity < 1 or v_item.quantity > 1000 then
      raise exception 'Jumlah per baris harus antara 1 dan 1000' using errcode = '22023';
    end if;
  end loop;

  if (select count(*) from jsonb_to_recordset(p_items) as x(variant_id uuid))
     <> (select count(distinct x.variant_id) from jsonb_to_recordset(p_items) as x(variant_id uuid)) then
    raise exception 'Satu varian hanya boleh muncul sekali dalam satu transaksi' using errcode = '22023';
  end if;
end;
$$;

-- Membalik semua riwayat penjualan transaksi yang belum dibalik dan mengembalikan stoknya
create function private.balik_penjualan(p_transaction_id uuid, p_user uuid, p_catatan text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_m record;
begin
  for v_m in
    select m.id, m.variant_id, m.quantity
      from public.stock_movements m
     where m.transaction_id = p_transaction_id
       and m.movement_type = 'sale'
       and not exists (select 1 from public.stock_movements r where r.reversal_of_id = m.id)
     order by m.variant_id, m.id
  loop
    -- quantity riwayat penjualan bernilai negatif, jadi mengurangkannya menambah stok
    update public.product_variants
       set stock_quantity = stock_quantity - v_m.quantity
     where id = v_m.variant_id;

    insert into public.stock_movements
      (variant_id, movement_type, quantity, transaction_id, reversal_of_id, notes, created_by)
    values
      (v_m.variant_id, 'reversal', -v_m.quantity, p_transaction_id, v_m.id, p_catatan, p_user);
  end loop;
end;
$$;

-- Buat penjualan
create function public.create_sale(p_payment_method text, p_notes text, p_items jsonb)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
  v_item record;
  v_v record;
  v_subtotal numeric(12,2);
  v_total numeric(12,2) := 0;
begin
  if not private.has_permission('sales') then
    raise exception 'Anda tidak memiliki izin membuat transaksi' using errcode = '42501';
  end if;
  if p_payment_method is null or p_payment_method not in ('cash', 'bank_transfer', 'qris') then
    raise exception 'Metode pembayaran tidak valid' using errcode = '22023';
  end if;
  perform private.pastikan_item_penjualan(p_items);

  insert into public.sales_transactions (payment_method, total_amount, created_by, notes)
  values (p_payment_method, 0, v_uid, nullif(btrim(p_notes), ''))
  returning id into v_id;

  for v_item in
    select x.variant_id, x.quantity
    from jsonb_to_recordset(p_items) as x(variant_id uuid, quantity integer)
    order by x.variant_id
  loop
    select v.stock_quantity, v.size, v.color, p.product_name, p.sale_price, p.is_active
      into v_v
      from public.product_variants v
      join public.products p on p.id = v.product_id
     where v.id = v_item.variant_id
       for update of v;

    if not found then
      raise exception 'Varian tidak ditemukan' using errcode = 'P0002';
    end if;
    if not v_v.is_active then
      raise exception 'Produk % tidak aktif dan tidak dapat dijual', v_v.product_name using errcode = '22023';
    end if;
    if v_v.stock_quantity < v_item.quantity then
      raise exception 'Stok tidak cukup untuk % % / % (tersisa %)',
        v_v.product_name, v_v.size, v_v.color, v_v.stock_quantity using errcode = '22023';
    end if;

    v_subtotal := v_item.quantity * v_v.sale_price;

    insert into public.transaction_items (transaction_id, variant_id, quantity, unit_price, subtotal)
    values (v_id, v_item.variant_id, v_item.quantity, v_v.sale_price, v_subtotal);

    update public.product_variants
       set stock_quantity = stock_quantity - v_item.quantity
     where id = v_item.variant_id;

    insert into public.stock_movements (variant_id, movement_type, quantity, transaction_id, created_by)
    values (v_item.variant_id, 'sale', -v_item.quantity, v_id, v_uid);

    v_total := v_total + v_subtotal;
  end loop;

  update public.sales_transactions set total_amount = v_total where id = v_id;
  return v_id;
end;
$$;

-- Edit isi keranjang transaksi yang selesai (tanggal dan metode pembayaran tidak berubah)
create function public.edit_sale(p_transaction_id uuid, p_notes text, p_items jsonb)
returns numeric
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_status text;
  v_harga_lama jsonb;
  v_harga numeric(12,2);
  v_item record;
  v_v record;
  v_subtotal numeric(12,2);
  v_total numeric(12,2) := 0;
begin
  if not private.has_permission('sales') then
    raise exception 'Anda tidak memiliki izin mengedit transaksi' using errcode = '42501';
  end if;
  perform private.pastikan_item_penjualan(p_items);

  select status into v_status
    from public.sales_transactions
   where id = p_transaction_id
     for update;
  if not found then
    raise exception 'Transaksi tidak ditemukan' using errcode = 'P0002';
  end if;
  if v_status <> 'completed' then
    raise exception 'Hanya transaksi yang selesai yang dapat diedit' using errcode = '22023';
  end if;

  -- Kunci semua varian terkait dalam urutan tetap agar tidak saling menunggu
  perform 1
    from public.product_variants
   where id in (
     select ti.variant_id from public.transaction_items ti where ti.transaction_id = p_transaction_id
     union
     select x.variant_id from jsonb_to_recordset(p_items) as x(variant_id uuid)
   )
   order by id
     for update;

  select coalesce(jsonb_object_agg(ti.variant_id::text, ti.unit_price), '{}'::jsonb)
    into v_harga_lama
    from public.transaction_items ti
   where ti.transaction_id = p_transaction_id;

  perform private.balik_penjualan(p_transaction_id, v_uid, 'Koreksi transaksi');
  delete from public.transaction_items where transaction_id = p_transaction_id;

  for v_item in
    select x.variant_id, x.quantity
    from jsonb_to_recordset(p_items) as x(variant_id uuid, quantity integer)
    order by x.variant_id
  loop
    select v.stock_quantity, v.size, v.color, p.product_name, p.sale_price, p.is_active
      into v_v
      from public.product_variants v
      join public.products p on p.id = v.product_id
     where v.id = v_item.variant_id;

    if not found then
      raise exception 'Varian tidak ditemukan' using errcode = 'P0002';
    end if;

    -- Varian yang sudah ada di transaksi mempertahankan harga lama; varian baru memakai harga saat ini
    if (v_harga_lama ->> v_item.variant_id::text) is not null then
      v_harga := (v_harga_lama ->> v_item.variant_id::text)::numeric;
    else
      if not v_v.is_active then
        raise exception 'Produk % tidak aktif dan tidak dapat dijual', v_v.product_name using errcode = '22023';
      end if;
      v_harga := v_v.sale_price;
    end if;

    if v_v.stock_quantity < v_item.quantity then
      raise exception 'Stok tidak cukup untuk % % / % (tersisa %)',
        v_v.product_name, v_v.size, v_v.color, v_v.stock_quantity using errcode = '22023';
    end if;

    v_subtotal := v_item.quantity * v_harga;

    insert into public.transaction_items (transaction_id, variant_id, quantity, unit_price, subtotal)
    values (p_transaction_id, v_item.variant_id, v_item.quantity, v_harga, v_subtotal);

    update public.product_variants
       set stock_quantity = stock_quantity - v_item.quantity
     where id = v_item.variant_id;

    insert into public.stock_movements (variant_id, movement_type, quantity, transaction_id, created_by)
    values (v_item.variant_id, 'sale', -v_item.quantity, p_transaction_id, v_uid);

    v_total := v_total + v_subtotal;
  end loop;

  update public.sales_transactions
     set total_amount = v_total,
         notes = coalesce(nullif(btrim(p_notes), ''), notes)
   where id = p_transaction_id;

  return v_total;
end;
$$;

-- Batalkan transaksi (hanya Owner)
create function public.cancel_sale(p_transaction_id uuid, p_reason text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_status text;
  v_alasan text := btrim(coalesce(p_reason, ''));
begin
  if not private.is_owner() then
    raise exception 'Hanya Owner yang boleh membatalkan transaksi' using errcode = '42501';
  end if;
  if v_alasan = '' then
    raise exception 'Alasan pembatalan wajib diisi' using errcode = '22023';
  end if;
  if length(v_alasan) > 500 then
    raise exception 'Alasan pembatalan maksimal 500 karakter' using errcode = '22023';
  end if;

  select status into v_status
    from public.sales_transactions
   where id = p_transaction_id
     for update;
  if not found then
    raise exception 'Transaksi tidak ditemukan' using errcode = 'P0002';
  end if;
  if v_status <> 'completed' then
    raise exception 'Transaksi sudah dibatalkan' using errcode = '22023';
  end if;

  perform 1
    from public.product_variants
   where id in (select ti.variant_id from public.transaction_items ti where ti.transaction_id = p_transaction_id)
   order by id
     for update;

  perform private.balik_penjualan(p_transaction_id, v_uid, 'Pembatalan transaksi: ' || v_alasan);

  update public.sales_transactions
     set status = 'cancelled',
         notes = case
                   when notes is null then 'Dibatalkan: ' || v_alasan
                   else notes || E'\nDibatalkan: ' || v_alasan
                 end
   where id = p_transaction_id;
end;
$$;

-- Hanya pengguna login yang boleh memanggil fungsi publik; fungsi bantu tidak bisa dipanggil klien
revoke all on function private.pastikan_item_penjualan(jsonb) from public, anon, authenticated;
revoke all on function private.balik_penjualan(uuid, uuid, text) from public, anon, authenticated;

revoke all on function public.create_sale(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.create_sale(text, text, jsonb) to authenticated;
revoke all on function public.edit_sale(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.edit_sale(uuid, text, jsonb) to authenticated;
revoke all on function public.cancel_sale(uuid, text) from public, anon, authenticated;
grant execute on function public.cancel_sale(uuid, text) to authenticated;

commit;