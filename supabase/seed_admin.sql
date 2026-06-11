-- ============================================================
-- Promote an existing user to admin.
--
-- Run AFTER you have registered the account at /auth/register
-- (the on_auth_user_created trigger creates the users_profile row,
--  defaulting user_type to 'buyer'). Then run this to make it an admin.
--
-- Replace the email below with your login email.
-- ============================================================

update public.users_profile
set user_type = 'admin'
where email = 'you@example.com';

-- Verify:
select id, email, name, user_type
from public.users_profile
where email = 'you@example.com';
