-- Fix profile after payment
-- Run this in your Supabase SQL editor, replacing 'your-user-id' with your actual user ID

UPDATE profiles 
SET 
  plan = 'pro',
  payment_status = 'active',
  is_active = true,
  sub_started_at = now(),
  sub_expires_at = now() + interval '1 month', -- For monthly subscription
  updated_at = now()
WHERE id = 'your-user-id'; -- Replace with your actual user ID

-- To find your user ID, run this first:
-- SELECT id, email FROM auth.users WHERE email = 'your-email@example.com';