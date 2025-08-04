-- Remove the trigger approach and use a webhook instead
DROP TRIGGER IF EXISTS on_profile_created ON profiles;
DROP FUNCTION IF EXISTS send_welcome_email_simple();

-- Create a simple function to call manually or via webhook
CREATE OR REPLACE FUNCTION send_welcome_email_manual(user_email text, user_name text DEFAULT NULL)
RETURNS json AS $$
DECLARE
  result json;
BEGIN
  SELECT net.http_post(
    'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
    '{"Content-Type": "application/json"}'::jsonb,
    json_build_object(
      'type', 'welcome',
      'email', user_email,
      'data', json_build_object(
        'name', COALESCE(user_name, split_part(user_email, '@', 1)),
        'dashboardUrl', 'https://textvault.app/dashboard'
      )
    )::text
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;