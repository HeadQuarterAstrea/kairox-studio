do $$
declare
  staff_user_id uuid;
begin
  select id
  into staff_user_id
  from auth.users
  where email = 'staff@example.com';

  if staff_user_id is null then
    raise exception 'No Supabase Auth user found for staff@example.com';
  end if;

  -- Replace the e-mail and role with the real staff member and one role from
  -- the allowed list in the staff_members table definition.
  insert into public.staff_members (user_id, role, display_name)
  values (staff_user_id, 'moderateur_junior', 'Nom affiché')
  on conflict (user_id) do update
  set role = excluded.role,
      display_name = excluded.display_name;
end
$$;
