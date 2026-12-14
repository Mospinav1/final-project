-- Run in Supabase → SQL Editor AFTER you have signed up in the app once.
-- Step 1: find your account.
select id, email, role from public.profiles order by created_at;
-- Step 2: promote it (replace the email).
update public.profiles set role = 'super_admin' where email = 'you@example.com';
