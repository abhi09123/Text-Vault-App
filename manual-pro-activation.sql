-- Manual Pro activation for current user (backup solution)
INSERT INTO profiles (
  id, plan, payment_status, billing_cycle, sub_started_at, sub_expires_at, 
  is_active, payment_provider, messages_count, daily_messages_count, 
  monthly_ocr_count, ocr_count, daily_ocr_count, trial_used, trial_warning_sent
) VALUES (
  '63482574-56e1-4604-918e-fa559373e994', 'pro', 'active', 'yearly',
  NOW(), NOW() + INTERVAL '1 year', true, 'paddle', 0, 0, 0, 0, 0, false, false
) ON CONFLICT (id) DO UPDATE SET
  plan = 'pro',
  payment_status = 'active',
  billing_cycle = 'yearly',
  sub_started_at = NOW(),
  sub_expires_at = NOW() + INTERVAL '1 year',
  is_active = true,
  payment_provider = 'paddle',
  updated_at = NOW();