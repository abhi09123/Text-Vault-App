-- Password reset email hook for Supabase Auth

-- Function to send custom password reset email
CREATE OR REPLACE FUNCTION send_custom_password_reset_email()
RETURNS TRIGGER AS $$
DECLARE
  user_name text;
BEGIN
  -- Only proceed if this is a password reset email
  IF NEW.email_action_type = 'recovery' THEN
    
    -- Get user name from profiles table
    SELECT COALESCE(name, split_part(NEW.email, '@', 1))
    INTO user_name
    FROM profiles 
    WHERE id = NEW.user_id;
    
    -- Send custom password reset email
    BEGIN
      PERFORM net.http_post(
        url := 'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
        headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.service_role_key') || '"}',
        body := json_build_object(
          'type', 'password_reset',
          'email', NEW.email,
          'data', json_build_object(
            'name', COALESCE(user_name, split_part(NEW.email, '@', 1)),
            'resetUrl', NEW.confirmation_url
          )
        )::text
      );
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'Failed to send custom password reset email: %', SQLERRM;
    END;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on auth.email_confirmations table
DROP TRIGGER IF EXISTS on_password_reset_email ON auth.email_confirmations;
CREATE TRIGGER on_password_reset_email
  AFTER INSERT ON auth.email_confirmations
  FOR EACH ROW EXECUTE FUNCTION send_custom_password_reset_email();