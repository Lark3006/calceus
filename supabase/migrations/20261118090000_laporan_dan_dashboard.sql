-- Calceus - Migrasi 3a: fungsi laporan dan dashboard (hanya membaca)
begin;

-- Ringkasan penjualan pada rentang tanggal (pendapatan, bukan laba bersih)
create function public.sales_summary(p_from date, p_to date)
returns table (total_sales numeric, transaction_count bigint, units_sold bigint)
language plpgsql stable set search_path = ''
as $$
begin
  if not private.has_any_permission(array['reports', 'dashboard']) then
    raise exception 'Anda tidak memiliki izin melihat laporan' using errcode = '42501';
  end if;
  if p_from is null or p_to is null or p_from > p_to then
    raise exception 'Rentang tanggal tidak valid' using errcode = '22023';
  end if;
  if p_to - p_from > 366 then
    raise exception 'Rentang tanggal maksimal 366 hari' using errcode = '22023';
  end if;

  return query
  select
    coalesce(sum(t.total_amount), 0)::numeric,
    count(*)::bigint,
    coalesce(sum(u.unit), 0)::bigint
  from public.sales_transactions t
  left join lateral (
    select sum(i.quantity) as unit
      from public.transaction_items i
     where i.transaction_id = t.id
  ) u on true
  where t.status = 'completed'
    and (t.transaction_date at time zone 'Asia/Jakarta')::date between p_from and p_to;
end;
$$;

-- Penjualan per hari; hari tanpa penjualan tetap tampil dengan nilai nol
create function public.sales_by_day(p_from date, p_to date)
returns table (day date, total_sales numeric, transaction_count bigint)
language plpgsql stable set search_path = ''
as $$
begin
  if not private.has_any_permission(array['reports', 'dashboard']) then
    raise exception 'Anda tidak memiliki izin melihat laporan' using errcode = '42501';
  end if;
  if p_from is null or p_to is null or p_from > p_to then
    raise exception 'Rentang tanggal tidak valid' using errcode = '22023';
  end if;
  if p_to - p_from > 366 then
    raise exception 'Rentang tanggal maksimal 366 hari' using errcode = '22023';
  end if;

  return query
  select
    d.hari::date,
    coalesce(sum(t.total_amount), 0)::numeric,
    count(t.id)::bigint
  from generate_series(p_from, p_to, interval '1 day') as d(hari)
  left join public.sales_transactions t
    on t.status = 'completed'
   and (t.transaction_date at time zone 'Asia/Jakarta')::date = d.hari::date
  group by d.hari
  order by d.hari;
end;
$$;

-- Produk terlaris berdasarkan jumlah pasang terjual
create function public.top_products(p_from date, p_to date, p_limit integer default 10)
returns table (product_id uuid, product_name text, units_sold bigint, total_sales numeric)
language plpgsql stable set search_path = ''
as $$
begin
  if not private.has_any_permission(array['reports', 'dashboard']) then
    raise exception 'Anda tidak memiliki izin melihat laporan' using errcode = '42501';
  end if;
  if p_from is null or p_to is null or p_from > p_to then
    raise exception 'Rentang tanggal tidak valid' using errcode = '22023';
  end if;
  if p_to - p_from > 366 then
    raise exception 'Rentang tanggal maksimal 366 hari' using errcode = '22023';
  end if;
  if p_limit is null or p_limit < 1 or p_limit > 50 then
    raise exception 'Batas baris harus antara 1 dan 50' using errcode = '22023';
  end if;

  return query
  select
    p.id,
    p.product_name,
    sum(i.quantity)::bigint,
    sum(i.subtotal)::numeric
  from public.transaction_items i
  join public.sales_transactions t on t.id = i.transaction_id
  join public.product_variants v on v.id = i.variant_id
  join public.products p on p.id = v.product_id
  where t.status = 'completed'
    and (t.transaction_date at time zone 'Asia/Jakarta')::date between p_from and p_to
  group by p.id, p.product_name
  order by sum(i.quantity) desc, sum(i.subtotal) desc, p.product_name
  limit p_limit;
end;
$$;

-- Varian yang stoknya menipis (produk aktif, stok <= batas minimum); total_low = jumlah seluruhnya
create function public.low_stock_variants(p_limit integer default 20)
returns table (
  variant_id uuid,
  product_name text,
  size text,
  color text,
  stock_quantity integer,
  minimum_stock integer,
  total_low bigint
)
language plpgsql stable set search_path = ''
as $$
begin
  if not private.has_any_permission(array['dashboard', 'inventory', 'reports']) then
    raise exception 'Anda tidak memiliki izin melihat stok' using errcode = '42501';
  end if;
  if p_limit is null or p_limit < 1 or p_limit > 200 then
    raise exception 'Batas baris harus antara 1 dan 200' using errcode = '22023';
  end if;

  return query
  select
    v.id,
    p.product_name,
    v.size,
    v.color,
    v.stock_quantity,
    v.minimum_stock,
    count(*) over ()
  from public.product_variants v
  join public.products p on p.id = v.product_id
  where p.is_active
    and v.stock_quantity <= v.minimum_stock
  order by (v.stock_quantity - v.minimum_stock), p.product_name, v.size
  limit p_limit;
end;
$$;

-- Hanya pengguna login yang boleh memanggil; pemeriksaan izin ada di dalam fungsi
revoke all on function public.sales_summary(date, date) from public, anon, authenticated;
grant execute on function public.sales_summary(date, date) to authenticated;
revoke all on function public.sales_by_day(date, date) from public, anon, authenticated;
grant execute on function public.sales_by_day(date, date) to authenticated;
revoke all on function public.top_products(date, date, integer) from public, anon, authenticated;
grant execute on function public.top_products(date, date, integer) to authenticated;
revoke all on function public.low_stock_variants(integer) from public, anon, authenticated;
grant execute on function public.low_stock_variants(integer) to authenticated;

commit;