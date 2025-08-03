/*
  # Update Plan System to Daily Limits
  
  Changes:
  1. Add daily tracking columns to profiles table
  2. Update triggers for daily message counting
  3. Modify RLS policies for daily limits instead of total limits
  4. Remove total message count restriction
*/

-- Add new columns for daily tracking
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS daily_messages_count integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_message_date date DEFAULT CURRENT_DATE;

-- Update existing profiles to have the new columns
UPDATE profiles 
SET daily_messages_count = 0, 
    last_message_date = CURRENT_DATE 
WHERE daily_messages_count IS NULL OR last_message_date IS NULL;

-- Function to increment daily message count
CREATE OR REPLACE FUNCTION increment_daily_message_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only track for free users
  IF get_user_plan(NEW.user_id) = 'free' THEN
    UPDATE profiles 
    SET 
      daily_messages_count = CASE 
        WHEN last_message_date = CURRENT_DATE THEN daily_messages_count + 1
        ELSE 1  -- Reset count for new day
      END,
      last_message_date = CURRENT_DATE,
      updated_at = now()
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;

-- Function to get user daily message count
CREATE OR REPLACE FUNCTION get_user_daily_message_count(user_id uuid)
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT 
    CASE 
      WHEN last_message_date = CURRENT_DATE THEN daily_messages_count
      ELSE 0  -- Reset count if it's a new day
    END
  FROM profiles 
  WHERE id = user_id;
$$;

-- Update the capture creation trigger
DROP TRIGGER IF EXISTS on_capture_created ON captures;
CREATE TRIGGER on_capture_created
  AFTER INSERT ON captures
  FOR EACH ROW EXECUTE FUNCTION increment_daily_message_count();

-- Function to decrement daily message count when capture is deleted
CREATE OR REPLACE FUNCTION decrement_daily_message_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only decrement for free users and if deleted on same day
  IF get_user_plan(OLD.user_id) = 'free' AND 
     DATE(OLD.created_at) = CURRENT_DATE THEN
    UPDATE profiles 
    SET daily_messages_count = GREATEST(0, daily_messages_count - 1),
        updated_at = now()
    WHERE id = OLD.user_id AND last_message_date = CURRENT_DATE;
  END IF;
  RETURN OLD;
END;
$$;

-- Update the capture deletion trigger
DROP TRIGGER IF EXISTS on_capture_deleted ON captures;
CREATE TRIGGER on_capture_deleted
  AFTER DELETE ON captures
  FOR EACH ROW EXECUTE FUNCTION decrement_daily_message_count();

-- Update captures RLS policy for daily limits
DROP POLICY IF EXISTS "Users can insert own captures" ON captures;
CREATE POLICY "Users can insert own captures"
  ON captures
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id AND (
      -- Pro users can save from anywhere
      get_user_plan(auth.uid()) = 'pro' OR
      -- Free users have daily restrictions (2 per day)
      (
        get_user_plan(auth.uid()) = 'free' AND
        get_user_daily_message_count(auth.uid()) < 2 AND
        source_url LIKE 'https://chat.openai.com%'
      )
    )
  );

-- Restrict capture editing to Pro users only (exclude trial users)
DROP POLICY IF EXISTS "Users can update own captures" ON captures;
CREATE POLICY "Users can update own captures"
  ON captures
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id AND
    get_user_plan(auth.uid()) = 'pro' AND
    (
      SELECT payment_status FROM profiles WHERE id = auth.uid()
    ) != 'trial'
  );

-- Add index for better performance on daily queries
CREATE INDEX IF NOT EXISTS idx_profiles_daily_tracking ON profiles(last_message_date, daily_messages_count);

-- Update existing profiles to reset daily count (optional - for clean start)
UPDATE profiles 
SET daily_messages_count = 0, 
    last_message_date = CURRENT_DATE,
    updated_at = now();