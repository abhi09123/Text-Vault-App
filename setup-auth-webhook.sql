-- Enable the auth webhook for welcome emails
-- This approach uses Supabase's built-in auth webhooks instead of database triggers

-- First, create a profiles table trigger to send welcome email after profile creation
CREATE OR REPLACE FUNCTION handle_new_user_profile()
RETURNS TRIGGER AS $$
DECLARE
  user_email TEXT;
  user_name TEXT;
BEGIN
  -- Get user email from auth.users
  SELECT email, COALESCE(raw_user_meta_data->>'name', split_part(email, '@', 1))
  INTO user_email, user_name
  FROM auth.users 
  WHERE id = NEW.id;
  
  -- Insert a job to send welcome email (we'll process this via a scheduled function)
  INSERT INTO email_queue (user_id, email_type, recipient_email, email_data, created_at)
  VALUES (
    NEW.id,
    'welcome',
    user_email,
    jsonb_build_object(
      'name', user_name,
      'dashboardUrl', 'https://textvault.app/dashboard'
    ),
    NOW()
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create email queue table if it doesn't exist
CREATE TABLE IF NOT EXISTS email_queue (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email_type TEXT NOT NULL,
  recipient_email TEXT NOT NULL,
  email_data JSONB DEFAULT '{}',
  processed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_email_queue_processed ON email_queue(processed, created_at);

-- Create the trigger on profiles table (after user profile is created)
DROP TRIGGER IF EXISTS on_profile_created_welcome_email ON profiles;

CREATE TRIGGER on_profile_created_welcome_email
  AFTER INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user_profile();

-- Enable RLS on email_queue
ALTER TABLE email_queue ENABLE ROW LEVEL SECURITY;

-- Create RLS policy for email_queue
CREATE POLICY "Service role can manage email queue" ON email_queue
  FOR ALL USING (auth.role() = 'service_role');