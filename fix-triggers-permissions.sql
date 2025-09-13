-- Re-enable triggers first
ALTER TABLE profiles ENABLE TRIGGER USER;

-- Fix the functions to use SECURITY DEFINER so they run with creator privileges
-- This allows them to access auth.users table

-- 1. Fix send_welcome_email_simple with SECURITY DEFINER
CREATE OR REPLACE FUNCTION send_welcome_email_simple()
RETURNS trigger 
SECURITY DEFINER -- This makes it run with creator (postgres) privileges
AS $$
BEGIN
  BEGIN
    PERFORM http_post(
      'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
      json_build_object(
        'type', 'welcome',
        'email', (SELECT email FROM auth.users WHERE id = NEW.id),
        'data', json_build_object(
          'name', COALESCE(NEW.id::text, 'User'),
          'dashboardUrl', 'https://textvault.app/dashboard'
        )
      )::text,
      'application/json'
    );
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'Failed to send welcome email: %', SQLERRM;
  END;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 2. Fix send_trial_expiry_warning with SECURITY DEFINER
CREATE OR REPLACE FUNCTION send_trial_expiry_warning()
RETURNS trigger 
SECURITY DEFINER
AS $$
BEGIN
  IF NEW.sub_expires_at IS NOT NULL 
     AND NEW.payment_status = 'trial'
     AND NEW.sub_expires_at::date = (CURRENT_DATE + INTERVAL '2 days')::date
     AND (OLD.trial_warning_sent IS NULL OR OLD.trial_warning_sent = false) THEN
    
    PERFORM http_post(
      'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
      json_build_object(
        'type', 'trial_expiry',
        'email', (SELECT email FROM auth.users WHERE id = NEW.id),
        'data', json_build_object(
          'daysLeft', 2,
          'upgradeUrl', 'https://textvault.app/pricing'
        )
      )::text,
      'application/json'
    );
    
    NEW.trial_warning_sent = true;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Fix send_upgrade_success_email with SECURITY DEFINER
CREATE OR REPLACE FUNCTION send_upgrade_success_email()
RETURNS trigger 
SECURITY DEFINER
AS $$
BEGIN
  IF NEW.plan = 'pro' 
     AND NEW.payment_status = 'active' 
     AND (OLD.payment_status IS NULL OR OLD.payment_status != 'active') THEN
    
    PERFORM http_post(
      'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
      json_build_object(
        'type', 'upgrade_success',
        'email', (SELECT email FROM auth.users WHERE id = NEW.id),
        'data', json_build_object(
          'plan', NEW.plan,
          'billingCycle', NEW.billing_cycle,
          'dashboardUrl', 'https://textvault.app/dashboard'
        )
      )::text,
      'application/json'
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. Fix handle_new_user_profile with SECURITY DEFINER
CREATE OR REPLACE FUNCTION handle_new_user_profile()
RETURNS trigger 
SECURITY DEFINER
AS $$
DECLARE
  user_email TEXT;
  user_name TEXT;
BEGIN
  -- Get user email from auth.users
  SELECT email, COALESCE(raw_user_meta_data->>'name', split_part(email, '@', 1))
  INTO user_email, user_name
  FROM auth.users 
  WHERE id = NEW.id;
  
  -- Insert a job to send welcome email
  INSERT INTO email_queue (user_id, email_type, recipient_email, email_data, created_at)
  VALUES (
    NEW.id,
    'welcome',
    user_email,
    jsonb_build_object(
      'name', user_name,
      'dashboardUrl', 'https://textvault.app/dashboard'
    ),
    NOW()
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;