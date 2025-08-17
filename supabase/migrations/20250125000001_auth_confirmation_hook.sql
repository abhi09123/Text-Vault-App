-- Auth confirmation email hook for Supabase Auth

-- Function to send custom auth confirmation email
CREATE OR REPLACE FUNCTION send_custom_auth_confirmation_email()
RETURNS TRIGGER AS $$
DECLARE
  user_name text;
BEGIN
  -- Only proceed if this is a signup confirmation email
  IF NEW.email_action_type = 'signup' THEN
    
    -- Get user name from auth.users metadata or email
    SELECT COALESCE(
      NEW.raw_user_meta_data->>'name',
      split_part(NEW.email, '@', 1)
    ) INTO user_name;
    
    -- Send custom auth confirmation email
    BEGIN
      PERFORM net.http_post(
        url := 'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
        headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.service_role_key') || '"}',
        body := json_build_object(
          'type', 'auth_confirmation',
          'email', NEW.email,
          'data', json_build_object(
            'name', user_name,
            'confirmUrl', NEW.confirmation_url
          )
        )::text
      );
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'Failed to send custom auth confirmation email: %', SQLERRM;
    END;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on auth.email_confirmations table for signup confirmations
DROP TRIGGER IF EXISTS on_auth_confirmation_email ON auth.email_confirmations;
CREATE TRIGGER on_auth_confirmation_email
  AFTER INSERT ON auth.email_confirmations
  FOR EACH ROW EXECUTE FUNCTION send_custom_auth_confirmation_email();