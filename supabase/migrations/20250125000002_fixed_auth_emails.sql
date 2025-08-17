-- Fixed auth email functions (no triggers since auth.email_confirmations doesn't exist)

-- Function to send password reset email (call manually)
CREATE OR REPLACE FUNCTION send_password_reset_email(user_email text, reset_url text)
RETURNS void AS $$
DECLARE
  user_name text;
BEGIN
  -- Get user name from profiles table
  SELECT COALESCE(name, split_part(user_email, '@', 1))
  INTO user_name
  FROM profiles p
  JOIN auth.users u ON p.id = u.id
  WHERE u.email = user_email;
  
  -- Send password reset email
  BEGIN
    PERFORM net.http_post(
      url := 'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
      headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.service_role_key') || '"}',
      body := json_build_object(
        'type', 'password_reset',
        'email', user_email,
        'data', json_build_object(
          'name', COALESCE(user_name, split_part(user_email, '@', 1)),
          'resetUrl', reset_url
        )
      )::text
    );
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'Failed to send password reset email: %', SQLERRM;
  END;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to send auth confirmation email (call manually)
CREATE OR REPLACE FUNCTION send_auth_confirmation_email(user_email text, confirm_url text)
RETURNS void AS $$
DECLARE
  user_name text;
BEGIN
  -- Get user name from email prefix
  SELECT split_part(user_email, '@', 1) INTO user_name;
  
  -- Send auth confirmation email
  BEGIN
    PERFORM net.http_post(
      url := 'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
      headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.service_role_key') || '"}',
      body := json_build_object(
        'type', 'auth_confirmation',
        'email', user_email,
        'data', json_build_object(
          'name', user_name,
          'confirmUrl', confirm_url
        )
      )::text
    );
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'Failed to send auth confirmation email: %', SQLERRM;
  END;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;