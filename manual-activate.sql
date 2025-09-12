-- Manually activate Pro plan for current user
UPDATE profiles 
SET 
  plan = 'pro',
  payment_status = 'active',
  billing_cycle = 'yearly',
  sub_started_at = NOW(),
  sub_expires_at = NOW() + INTERVAL '1 year',
  is_active = true,
  updated_at = NOW()
WHERE id = '63482574-56e1-4604-918e-fa559373e994';