-- Fix the daily message count function
CREATE OR REPLACE FUNCTION get_user_daily_message_count(user_id uuid)
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT 
    CASE 
      WHEN last_message_date = CURRENT_DATE THEN COALESCE(daily_messages_count, 0)
      ELSE 0  -- Reset count if it's a new day
    END
  FROM profiles 
  WHERE id = user_id;
$$;

-- Update the RLS policy to be more permissive for debugging
DROP POLICY IF EXISTS "Users can insert own captures" ON captures;
CREATE POLICY "Users can insert own captures"
  ON captures
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id AND (
      -- Pro users can save from anywhere
      get_user_plan(auth.uid()) = 'pro' OR
      -- Free users have daily restrictions (2 per day) and ChatGPT only
      (
        get_user_plan(auth.uid()) = 'free' AND
        COALESCE(get_user_daily_message_count(auth.uid()), 0) < 2 AND
        (source_url LIKE 'https://chatgpt.com%' OR source_url IS NULL)
      )
    )
  );