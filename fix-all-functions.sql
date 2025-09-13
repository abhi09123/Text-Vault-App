-- Fix ALL database functions to use http_post instead of net.http_post

-- 1. Fix send_auth_confirmation_email
CREATE OR REPLACE FUNCTION send_auth_confirmation_email(user_email text, confirm_url text)
RETURNS void AS $$
DECLARE
  user_name text;
BEGIN
  SELECT split_part(user_email, '@', 1) INTO user_name;
  
  BEGIN
    PERFORM http_post(
      'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
      json_build_object(
        'type', 'auth_confirmation',
        'email', user_email,
        'data', json_build_object(
          'name', user_name,
          'confirmUrl', confirm_url
        )
      )::text,
      'application/json'
    );
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'Failed to send auth confirmation email: %', SQLERRM;
  END;
END;
$$ LANGUAGE plpgsql;

-- 2. Fix send_welcome_email_simple
CREATE OR REPLACE FUNCTION send_welcome_email_simple()
RETURNS trigger AS $$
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

-- 3. Fix send_welcome_email_profile
CREATE OR REPLACE FUNCTION send_welcome_email_profile()
RETURNS trigger AS $$
BEGIN
  BEGIN
    PERFORM http_post(
      'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
      json_build_object(
        'type', 'welcome',
        'email', NEW.email,
        'data', json_build_object(
          'name', COALESCE(NEW.name, split_part(NEW.email, '@', 1)),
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

-- 4. Fix send_trial_expiry_warning
CREATE OR REPLACE FUNCTION send_trial_expiry_warning()
RETURNS trigger AS $$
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

-- 5. Fix send_upgrade_success_email
CREATE OR REPLACE FUNCTION send_upgrade_success_email()
RETURNS trigger AS $$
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