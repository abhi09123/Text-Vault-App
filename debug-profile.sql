-- Check current profile status
SELECT 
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
FROM profiles 
WHERE id = 'cc4fd1cb-d1a0-40ad-a8b4-304a07e8427d';