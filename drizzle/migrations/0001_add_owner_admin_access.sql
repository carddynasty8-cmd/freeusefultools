create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);

grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;

alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users can view their own roles"
on public.user_roles
for select
to authenticated
using (user_id = (select auth.uid()));

grant select on public.lifetime_codes to authenticated;
grant select on public.lifetime_devices to authenticated;

create policy "Admins can view lifetime codes"
on public.lifetime_codes
for select
to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins can view lifetime devices"
on public.lifetime_devices
for select
to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

create index if not exists lifetime_devices_code_id_idx on public.lifetime_devices (code_id);

create or replace function public.grant_owner_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if lower(new.email) = 'carddynasty8@gmail.com' and new.email_confirmed_at is not null then
    insert into public.user_roles (user_id, role)
    values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
  return new;
exception when others then
  return new;
end;
$$;

revoke execute on function public.grant_owner_admin() from public, anon, authenticated;

drop trigger if exists on_auth_user_owner_admin on auth.users;
create trigger on_auth_user_owner_admin
  after insert or update of email_confirmed_at on auth.users
  for each row execute function public.grant_owner_admin();