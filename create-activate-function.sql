-- Create function to activate pro plan
CREATE OR REPLACE FUNCTION activate_pro_plan(
  user_id UUID,
  billing_cycle TEXT
) RETURNS JSON AS $$
DECLARE
  expires_at TIMESTAMP;
BEGIN
  -- Calculate expiration date
  IF billing_cycle = 'yearly' THEN
    expires_at := NOW() + INTERVAL '1 year';
  ELSE
    expires_at := NOW() + INTERVAL '1 month';
  END IF;

  -- Insert or update profile
  INSERT INTO profiles (
    id, plan, payment_status, billing_cycle, 
    sub_started_at, sub_expires_at, is_active, 
    created_at, updated_at
  ) VALUES (
    user_id, 'pro', 'active', billing_cycle,
    NOW(), expires_at, true,
    NOW(), NOW()
  ) ON CONFLICT (id) DO UPDATE SET
    plan = 'pro',
    payment_status = 'active',
    billing_cycle = EXCLUDED.billing_cycle,
    sub_started_at = NOW(),
    sub_expires_at = expires_at,
    is_active = true,
    updated_at = NOW();

  RETURN json_build_object('success', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;