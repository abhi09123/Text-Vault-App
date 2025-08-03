-- Fix RLS policy violation for captures
-- This addresses the "new row violates row-level security policy" error

-- 1. First, ensure all users have profiles (this might be missing)
INSERT INTO profiles (id, plan, messages_count, daily_messages_count, last_message_date, created_at, updated_at)
SELECT 
  id, 
  'free', 
  0, 
  0, 
  CURRENT_DATE, 
  now(), 
  now()
FROM auth.users 
WHERE id NOT IN (SELECT id FROM profiles)
ON CONFLICT (id) DO NOTHING;

-- 2. Update the RLS policy to handle the correct ChatGPT URL and add better error handling
DROP POLICY IF EXISTS "Users can insert own captures" ON captures;

CREATE POLICY "Users can insert own captures"
  ON captures
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id AND (
      -- Pro users can save from anywhere
      COALESCE(get_user_plan(auth.uid()), 'free') = 'pro' OR
      -- Free users have daily restrictions (2 per day) and ChatGPT only
      (
        COALESCE(get_user_plan(auth.uid()), 'free') = 'free' AND
        COALESCE(get_user_daily_message_count(auth.uid()), 0) < 2 AND
        (source_url LIKE 'https://chatgpt.com%' OR source_url LIKE 'https://chat.openai.com%')
      )
    )
  );

-- 3. Update the helper functions to handle missing profiles gracefully
CREATE OR REPLACE FUNCTION get_user_plan(user_id uuid)
RETURNS text
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT COALESCE(plan, 'free') FROM profiles WHERE id = user_id;
$$;

CREATE OR REPLACE FUNCTION get_user_daily_message_count(user_id uuid)
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT 
    CASE 
      WHEN p.last_message_date = CURRENT_DATE THEN COALESCE(p.daily_messages_count, 0)
      ELSE 0  -- Reset count if it's a new day
    END
  FROM profiles p
  WHERE p.id = user_id
  UNION ALL
  SELECT 0 WHERE NOT EXISTS (SELECT 1 FROM profiles WHERE id = user_id)
  LIMIT 1;
$$;

-- 4. Ensure the profile creation trigger is working
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO profiles (id, plan, messages_count, daily_messages_count, last_message_date, created_at, updated_at)
  VALUES (NEW.id, 'free', 0, 0, CURRENT_DATE, now(), now())
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();