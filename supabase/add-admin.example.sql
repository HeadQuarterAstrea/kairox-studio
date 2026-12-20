do $$
declare
  admin_user_id uuid;
begin
  select id
  into admin_user_id
  from auth.users
  where email = 'tornerlucas89@gmail.com';

  if admin_user_id is null then
    raise exception 'No Supabase Auth user found for admin@example.com';
  end if;

  insert into public.admin_users (user_id)
  values (admin_user_id)
  on conflict (user_id) do nothing;

  insert into public.staff_members (user_id, role)
  values (admin_user_id, 'administrateur')
  on conflict (user_id) do update
  set role = excluded.role;
end
$$;
