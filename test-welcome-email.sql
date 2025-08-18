-- Test welcome email system
-- Run this in Supabase SQL Editor to check

-- 1. Check if profiles are being created
SELECT id, created_at, plan FROM profiles ORDER BY created_at DESC LIMIT 5;

-- 2. Check if cron jobs are being created
SELECT jobname, schedule, command FROM cron.job WHERE jobname LIKE 'welcome_email_%' LIMIT 5;

-- 3. Check if send-email function exists
SELECT * FROM pg_proc WHERE proname = 'send_delayed_welcome_email';

-- 4. Test sending welcome email manually (replace with actual user ID)
-- SELECT send_delayed_welcome_email('your-user-id-here');

-- 5. Check if service role key is set
SELECT current_setting('app.service_role_key', true);