-- Remove all previous functions and use a simple approach
DROP FUNCTION IF EXISTS send_welcome_email_manual(text, text);
DROP FUNCTION IF EXISTS net.http_post(text, jsonb, text);

-- Enable the http extension properly
CREATE EXTENSION IF NOT EXISTS http WITH SCHEMA extensions;

-- Create a simple function that uses the correct http extension
CREATE OR REPLACE FUNCTION send_welcome_email_manual(user_email text, user_name text DEFAULT NULL)
RETURNS json AS $$
DECLARE
  result json;
  request_body text;
BEGIN
  -- Build the request body
  request_body := json_build_object(
    'type', 'welcome',
    'email', user_email,
    'data', json_build_object(
      'name', COALESCE(user_name, split_part(user_email, '@', 1)),
      'dashboardUrl', 'https://textvault.app/dashboard'
    )
  )::text;
  
  -- Make the HTTP request using the correct function signature
  SELECT extensions.http_post(
    'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
    request_body,
    'application/json'
  ) INTO result;
  
  RETURN result;
EXCEPTION WHEN OTHERS THEN
  RETURN json_build_object('error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;