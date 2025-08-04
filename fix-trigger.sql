-- Fix the email trigger
-- First, let's create a simpler approach using a function that calls the edge function

CREATE OR REPLACE FUNCTION send_welcome_email_simple()
RETURNS TRIGGER AS $$
BEGIN
  -- Use pg_net extension instead
  PERFORM
    net.http_post(
      url := 'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key', true)
      ),
      body := jsonb_build_object(
        'type', 'welcome',
        'email', NEW.email,
        'data', jsonb_build_object(
          'name', COALESCE(NEW.name, split_part(NEW.email, '@', 1)),
          'dashboardUrl', 'https://textvault.app/dashboard'
        )
      )::text
    );
  
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Don't fail the insert if email fails
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop old trigger and create new one
DROP TRIGGER IF EXISTS on_profile_created ON profiles;
CREATE TRIGGER on_profile_created
  AFTER INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION send_welcome_email_simple();