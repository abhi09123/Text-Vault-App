-- Create profile if it doesn't exist and activate Pro plan
INSERT INTO profiles (
  id,
  plan,
  payment_status,
  billing_cycle,
  sub_started_at,
  sub_expires_at,
  is_active,
  trial_used,
  created_at,
  updated_at
) VALUES (
  'cc4fd1cb-d1a0-40ad-a8b4-304a07e8427d',
  'pro',
  'active',
  'yearly',
  NOW(),
  NOW() + INTERVAL '1 year',
  true,
  false,
  NOW(),
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  plan = 'pro',
  payment_status = 'active',
  billing_cycle = 'yearly',
  sub_started_at = NOW(),
  sub_expires_at = NOW() + INTERVAL '1 year',
  is_active = true,
  updated_at = NOW();