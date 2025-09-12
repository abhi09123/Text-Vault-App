-- Fix all database functions to use correct http_post function
-- Update send_password_reset_email function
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
  
  -- Send password reset email using correct function
  BEGIN
    PERFORM http_post(
      'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
      json_build_object(
        'type', 'password_reset',
        'email', user_email,
        'data', json_build_object(
          'name', COALESCE(user_name, split_part(user_email, '@', 1)),
          'resetUrl', reset_url
        )
      )::text,
      'application/json'
    );
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'Failed to send password reset email: %', SQLERRM;
  END;
END;
$$ LANGUAGE plpgsql;

-- Update other functions similarly
CREATE OR REPLACE FUNCTION send_welcome_email()
RETURNS trigger AS $$
BEGIN
  -- Call the email service (don't fail if email fails)
  BEGIN
    PERFORM http_post(
      'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
      json_build_object(
        'type', 'welcome',
        'email', NEW.email,
        'data', json_build_object(
          'name', COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
          'dashboardUrl', 'https://textvault.app/dashboard'
        )
      )::text,
      'application/json'
    );
  EXCEPTION WHEN OTHERS THEN
    -- Log error but don't fail user creation
    RAISE WARNING 'Failed to send welcome email: %', SQLERRM;
  END;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;