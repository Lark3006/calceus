-- Calceus - Migrasi 3b: pengelolaan pegawai oleh Owner
begin;

-- Daftar pegawai beserta izinnya (hanya Owner)
create function public.list_employees()
returns table (id uuid, full_name text, email text, is_active boolean, permission_keys text[])
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not private.is_owner() then
    raise exception 'Hanya Owner yang boleh melihat daftar pegawai' using errcode = '42501';
  end if;

  return query
  select
    p.id,
    p.full_name::text,
    u.email::text,
    p.is_active,
    coalesce(
      array(
        select pm.permission_key::text
          from public.employee_permissions ep
          join public.permissions pm on pm.id = ep.permission_id
         where ep.employee_id = p.id
         order by pm.permission_key
      ),
      '{}'::text[]
    )
  from public.profiles p
  left join auth.users u on u.id = p.id
  where p.role = 'employee'
  order by p.full_name;
end;
$$;

-- Mengganti seluruh izin seorang pegawai dalam satu transaksi (hanya Owner)
create function public.set_employee_permissions(p_employee_id uuid, p_permission_keys text[])
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_role text;
  v_keys text[];
  v_tidak_dikenal text[];
begin
  if not private.is_owner() then
    raise exception 'Hanya Owner yang boleh mengubah izin pegawai' using errcode = '42501';
  end if;
  if p_employee_id is null or p_permission_keys is null then
    raise exception 'Pegawai dan daftar izin wajib diisi' using errcode = '22023';
  end if;
  if cardinality(p_permission_keys) > 50 then
    raise exception 'Daftar izin terlalu panjang' using errcode = '22023';
  end if;
  if array_position(p_permission_keys, null::text) is not null then
    raise exception 'Daftar izin tidak boleh berisi nilai kosong' using errcode = '22023';
  end if;

  select p.role::text into v_role from public.profiles p where p.id = p_employee_id for update;
  if not found then
    raise exception 'Pegawai tidak ditemukan' using errcode = 'P0002';
  end if;
  if v_role <> 'employee' then
    raise exception 'Izin hanya dapat diatur untuk akun pegawai' using errcode = '22023';
  end if;

  select coalesce(array_agg(distinct k), '{}'::text[]) into v_keys
    from unnest(p_permission_keys) as k;

  if 'users' = any (v_keys) then
    raise exception 'Izin pengguna hanya untuk Owner' using errcode = '22023';
  end if;

  select coalesce(array_agg(k), '{}'::text[]) into v_tidak_dikenal
    from unnest(v_keys) as k
   where not exists (select 1 from public.permissions pm where pm.permission_key = k);
  if cardinality(v_tidak_dikenal) > 0 then
    raise exception 'Izin tidak dikenal: %', array_to_string(v_tidak_dikenal, ', ') using errcode = '22023';
  end if;

  delete from public.employee_permissions where employee_id = p_employee_id;

  insert into public.employee_permissions (employee_id, permission_id)
  select p_employee_id, pm.id
    from public.permissions pm
   where pm.permission_key = any (v_keys);
end;
$$;

-- Mengaktifkan atau menonaktifkan akun pegawai (hanya Owner)
create function public.set_employee_active(p_employee_id uuid, p_active boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_role text;
begin
  if not private.is_owner() then
    raise exception 'Hanya Owner yang boleh mengubah status pegawai' using errcode = '42501';
  end if;
  if p_employee_id is null or p_active is null then
    raise exception 'Pegawai dan status wajib diisi' using errcode = '22023';
  end if;

  select p.role::text into v_role from public.profiles p where p.id = p_employee_id for update;
  if not found then
    raise exception 'Pegawai tidak ditemukan' using errcode = 'P0002';
  end if;
  if v_role <> 'employee' then
    raise exception 'Status hanya dapat diubah untuk akun pegawai' using errcode = '22023';
  end if;

  update public.profiles set is_active = p_active where id = p_employee_id;
end;
$$;

revoke all on function public.list_employees() from public, anon, authenticated;
grant execute on function public.list_employees() to authenticated;
revoke all on function public.set_employee_permissions(uuid, text[]) from public, anon, authenticated;
grant execute on function public.set_employee_permissions(uuid, text[]) to authenticated;
revoke all on function public.set_employee_active(uuid, boolean) from public, anon, authenticated;
grant execute on function public.set_employee_active(uuid, boolean) to authenticated;

commit;