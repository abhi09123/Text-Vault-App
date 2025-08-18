-- Fix welcome email system
-- Run this in Supabase SQL Editor

-- Create simple welcome email function that calls edge function directly
CREATE OR REPLACE FUNCTION send_welcome_email_simple()
RETURNS TRIGGER AS $$
BEGIN
  -- Call the email service directly without service role key
  BEGIN
    PERFORM net.http_post(
      url := 'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
      headers := '{"Content-Type": "application/json"}',
      body := json_build_object(
        'type', 'welcome',
        'email', (SELECT email FROM auth.users WHERE id = NEW.id),
        'data', json_build_object(
          'name', COALESCE(NEW.id::text, 'User'),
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

-- Replace the trigger to use simple function
DROP TRIGGER IF EXISTS on_profile_created ON profiles;
CREATE TRIGGER on_profile_created
  AFTER INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION send_welcome_email_simple();