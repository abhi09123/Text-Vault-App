-- Fix all email triggers to work without service role key
-- Run this in Supabase SQL Editor

-- 1. Fix trial expiry warning email
CREATE OR REPLACE FUNCTION send_trial_expiry_warning_simple()
RETURNS TRIGGER AS $$
BEGIN
  -- Only send if trial is expiring in 2 days and user hasn't been notified
  IF NEW.sub_expires_at IS NOT NULL 
     AND NEW.payment_status = 'trial'
     AND NEW.sub_expires_at::date = (CURRENT_DATE + INTERVAL '2 days')::date
     AND (OLD.trial_warning_sent IS NULL OR OLD.trial_warning_sent = false) THEN
    
    -- Send trial expiry warning email
    BEGIN
      PERFORM net.http_post(
        url := 'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
        headers := '{"Content-Type": "application/json"}',
        body := json_build_object(
          'type', 'trial_expiry',
          'email', (SELECT email FROM auth.users WHERE id = NEW.id),
          'data', json_build_object(
            'daysLeft', 2,
            'upgradeUrl', 'https://textvault.app/pricing'
          )
        )::text
      );
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'Failed to send trial expiry email: %', SQLERRM;
    END;
    
    -- Mark as notified
    NEW.trial_warning_sent = true;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Fix upgrade success email
CREATE OR REPLACE FUNCTION send_upgrade_success_email_simple()
RETURNS TRIGGER AS $$
BEGIN
  -- Send email when user upgrades to pro (payment_status changes to 'active')
  IF NEW.plan = 'pro' 
     AND NEW.payment_status = 'active' 
     AND (OLD.payment_status IS NULL OR OLD.payment_status != 'active') THEN
    
    BEGIN
      PERFORM net.http_post(
        url := 'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
        headers := '{"Content-Type": "application/json"}',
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
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'Failed to send upgrade success email: %', SQLERRM;
    END;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Replace all triggers with simple versions
DROP TRIGGER IF EXISTS on_profile_updated ON profiles;
CREATE TRIGGER on_profile_updated
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION send_trial_expiry_warning_simple();

DROP TRIGGER IF EXISTS on_profile_upgrade ON profiles;
CREATE TRIGGER on_profile_upgrade
  AFTER UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION send_upgrade_success_email_simple();