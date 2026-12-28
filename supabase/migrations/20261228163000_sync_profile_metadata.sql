-- Keep profiles in sync when Auth writes app_metadata after the initial insert.
create or replace function private.sync_profile_from_auth()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, title, department, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_app_meta_data ->> 'full_name', split_part(coalesce(new.email, 'employee'), '@', 1)),
    coalesce(new.raw_app_meta_data ->> 'title', 'Employee'),
    coalesce(new.raw_app_meta_data ->> 'department', 'engineering'),
    coalesce(new.raw_app_meta_data ->> 'role', 'employee')
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = excluded.full_name,
        title = excluded.title,
        department = excluded.department,
        role = excluded.role;
  return new;
end;
$$;

revoke all on function private.sync_profile_from_auth() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists on_auth_user_updated on auth.users;
drop function if exists private.handle_new_user();

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.sync_profile_from_auth();

create trigger on_auth_user_updated
  after update of email, raw_app_meta_data on auth.users
  for each row execute function private.sync_profile_from_auth();

update public.profiles p
set
  email = u.email,
  full_name = coalesce(u.raw_app_meta_data ->> 'full_name', p.full_name),
  title = coalesce(u.raw_app_meta_data ->> 'title', p.title),
  department = coalesce(u.raw_app_meta_data ->> 'department', p.department),
  role = coalesce(u.raw_app_meta_data ->> 'role', p.role)
from auth.users u
where p.id = u.id;
