do $$
declare
  admin_user_id uuid;
begin
  select id
  into admin_user_id
  from auth.users
  where email = 'admin@example.com';

  if admin_user_id is null then
    raise exception 'No Supabase Auth user found for admin@example.com';
  end if;

  insert into public.admin_users (user_id)
  values (admin_user_id)
  on conflict (user_id) do nothing;
end
$$;
