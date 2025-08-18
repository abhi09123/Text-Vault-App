-- Find your user ID first
SELECT id, email FROM auth.users ORDER BY created_at DESC LIMIT 5;

-- Then update your profile (replace YOUR_USER_ID with actual ID from above)
UPDATE profiles 
SET 
  plan = 'pro',
  payment_status = 'active',
  is_active = true,
  sub_started_at = now(),
  sub_expires_at = now() + interval '1 month',
  updated_at = now()
WHERE id = 'YOUR_USER_ID_HERE';

-- Verify the update
SELECT id, plan, payment_status, is_active, sub_expires_at FROM profiles WHERE plan = 'pro';