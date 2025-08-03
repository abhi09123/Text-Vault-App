-- Fix the RLS policy for captures insert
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
        get_user_daily_message_count(auth.uid()) < 2 AND
        source_url LIKE 'https://chatgpt.com%'
      )
    )
  );