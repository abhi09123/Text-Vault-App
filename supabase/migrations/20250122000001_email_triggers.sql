-- Email triggers for Text Vault

-- Enable the net extension for HTTP requests
CREATE EXTENSION IF NOT EXISTS http WITH SCHEMA extensions;
CREATE SCHEMA IF NOT EXISTS net;
CREATE OR REPLACE FUNCTION net.http_post(url text, headers jsonb DEFAULT '{}'::jsonb, body text DEFAULT '')
RETURNS jsonb
LANGUAGE plpgsql
AS $$
DECLARE
  result jsonb;
BEGIN
  SELECT extensions.http_post(url, body, 'application/json', headers) INTO result;
  RETURN result;
END;
$$;

-- Function to send welcome email
CREATE OR REPLACE FUNCTION send_welcome_email()
RETURNS TRIGGER AS $$
BEGIN
  -- Call the email service (don't fail if email fails)
  BEGIN
    PERFORM net.http_post(
      url := 'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
      headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.service_role_key') || '"}',
      body := json_build_object(
        'type', 'welcome',
        'email', NEW.email,
        'data', json_build_object(
          'name', COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
          'dashboardUrl', 'https://textvault.app/dashboard'
        )
      )::text
    );
  EXCEPTION WHEN OTHERS THEN
    -- Log error but don't fail user creation
    RAISE WARNING 'Failed to send welcome email: %', SQLERRM;
  END;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to send welcome email when profile is created
CREATE OR REPLACE FUNCTION send_welcome_email_profile()
RETURNS TRIGGER AS $$
BEGIN
  -- Call the email service (don't fail if email fails)
  BEGIN
    PERFORM net.http_post(
      url := 'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
      headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.service_role_key') || '"}',
      body := json_build_object(
        'type', 'welcome',
        'email', NEW.email,
        'data', json_build_object(
          'name', COALESCE(NEW.name, split_part(NEW.email, '@', 1)),
          'dashboardUrl', 'https://textvault.app/dashboard'
        )
      )::text
    );
  EXCEPTION WHEN OTHERS THEN
    -- Log error but don't fail profile creation
    RAISE WARNING 'Failed to send welcome email: %', SQLERRM;
  END;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to send trial expiry warning
CREATE OR REPLACE FUNCTION send_trial_expiry_warning()
RETURNS TRIGGER AS $$
BEGIN
  -- Only send if trial is expiring in 2 days and user hasn't been notified
  IF NEW.sub_expires_at IS NOT NULL 
     AND NEW.payment_status = 'trial'
     AND NEW.sub_expires_at::date = (CURRENT_DATE + INTERVAL '2 days')::date
     AND (OLD.trial_warning_sent IS NULL OR OLD.trial_warning_sent = false) THEN
    
    -- Send trial expiry warning email
    PERFORM net.http_post(
      url := 'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
      headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.service_role_key') || '"}',
      body := json_build_object(
        'type', 'trial_expiry',
        'email', (SELECT email FROM auth.users WHERE id = NEW.id),
        'data', json_build_object(
          'daysLeft', 2,
          'upgradeUrl', 'https://textvault.app/pricing'
        )
      )::text
    );
    
    -- Mark as notified
    NEW.trial_warning_sent = true;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to send upgrade success email
CREATE OR REPLACE FUNCTION send_upgrade_success_email()
RETURNS TRIGGER AS $$
BEGIN
  -- Send email when user upgrades to pro (payment_status changes to 'active')
  IF NEW.plan = 'pro' 
     AND NEW.payment_status = 'active' 
     AND (OLD.payment_status IS NULL OR OLD.payment_status != 'active') THEN
    
    PERFORM net.http_post(
      url := 'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
      headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.service_role_key') || '"}',
      body := json_build_object(
        'type', 'upgrade_success',
        'email', (SELECT email FROM auth.users WHERE id = NEW.id),
        'data', json_build_object(
          'plan', NEW.plan,
          'billingCycle', NEW.billing_cycle,
          'dashboardUrl', 'https://textvault.app/dashboard'
        )
      )::text
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add trial_warning_sent column to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS trial_warning_sent boolean DEFAULT false;

-- Create trigger on profiles table instead (created after auth.users)
DROP TRIGGER IF EXISTS on_profile_created ON profiles;
CREATE TRIGGER on_profile_created
  AFTER INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION send_welcome_email_profile();

DROP TRIGGER IF EXISTS on_profile_updated ON profiles;
CREATE TRIGGER on_profile_updated
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION send_trial_expiry_warning();

DROP TRIGGER IF EXISTS on_profile_upgrade ON profiles;
CREATE TRIGGER on_profile_upgrade
  AFTER UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION send_upgrade_success_email();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA net TO postgres, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION net.http_post TO postgres, anon, authenticated, service_role;