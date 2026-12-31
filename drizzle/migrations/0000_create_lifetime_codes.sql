create table public.lifetime_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  stripe_session_id text not null unique,
  customer_email text,
  created_at timestamptz not null default now()
);

create table public.lifetime_devices (
  id uuid primary key default gen_random_uuid(),
  code_id uuid not null references public.lifetime_codes (id) on delete cascade,
  device_id text not null,
  activated_at timestamptz not null default now(),
  unique (code_id, device_id)
);

grant all on public.lifetime_codes to service_role;
grant all on public.lifetime_devices to service_role;

alter table public.lifetime_codes enable row level security;
alter table public.lifetime_devices enable row level security;

-- No policies on purpose: rows are reached only through the definer functions below.

create or replace function public.register_lifetime_code(_code text, _session_id text, _customer_email text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if _code is null or length(trim(_code)) < 12 or length(_code) > 64
     or _session_id is null or length(_session_id) < 8 or length(_session_id) > 255 then
    raise exception 'invalid lifetime code';
  end if;
  insert into public.lifetime_codes (code, stripe_session_id, customer_email)
  values (upper(trim(_code)), _session_id, nullif(trim(coalesce(_customer_email, '')), ''))
  on conflict do nothing;
end;
$$;

create or replace function public.lookup_lifetime_code(_code text)
returns table (found boolean, stripe_session_id text)
language sql
stable
security definer
set search_path = public
as $$
  select true, c.stripe_session_id
  from public.lifetime_codes c
  where c.code = upper(trim(_code))
  limit 1;
$$;

create or replace function public.activate_lifetime_device(_code text, _device_id text)
returns table (ok boolean, status text, devices_used integer, device_limit integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code_id uuid;
  v_used integer;
  v_limit constant integer := 3;
begin
  if _device_id is null or length(_device_id) < 8 or length(_device_id) > 128 then
    return query select false, 'invalid', 0, v_limit;
    return;
  end if;

  select c.id into v_code_id
  from public.lifetime_codes c
  where c.code = upper(trim(_code));

  if v_code_id is null then
    return query select false, 'invalid', 0, v_limit;
    return;
  end if;

  perform pg_advisory_xact_lock(hashtext(v_code_id::text));

  select count(*)::integer into v_used from public.lifetime_devices d where d.code_id = v_code_id;

  if exists (
    select 1 from public.lifetime_devices d
    where d.code_id = v_code_id and d.device_id = _device_id
  ) then
    return query select true, 'activated', v_used, v_limit;
    return;
  end if;

  if v_used >= v_limit then
    return query select false, 'limit', v_used, v_limit;
    return;
  end if;

  insert into public.lifetime_devices (code_id, device_id) values (v_code_id, _device_id);
  return query select true, 'activated', v_used + 1, v_limit;
end;
$$;

revoke execute on function public.register_lifetime_code(text, text, text) from public;
revoke execute on function public.lookup_lifetime_code(text) from public;
revoke execute on function public.activate_lifetime_device(text, text) from public;
grant execute on function public.register_lifetime_code(text, text, text) to anon, service_role;
grant execute on function public.lookup_lifetime_code(text) to anon, service_role;
grant execute on function public.activate_lifetime_device(text, text) to anon, service_role;