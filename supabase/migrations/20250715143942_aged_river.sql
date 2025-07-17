/*
  # Add User Plan System

  1. New Tables
    - `profiles` table for user plan information
      - `id` (uuid, references auth.users)
      - `plan` (text, default 'free')
      - `messages_count` (integer, default 0)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `profiles` table
    - Add policies for users to read/update their own profile
    - Update `captures` RLS to enforce plan limits
    - Update `folders` RLS to restrict to Pro users only

  3. Functions & Triggers
    - Auto-create profile on user signup
    - Auto-increment message count for free users
    - Helper function to get user plan for RLS
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  plan text NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro')),
  messages_count integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
CREATE POLICY "Users can view own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- Function to get user plan (for use in RLS policies)
CREATE OR REPLACE FUNCTION get_user_plan(user_id uuid)
RETURNS text
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT plan FROM profiles WHERE id = user_id;
$$;

-- Function to get user message count (for use in RLS policies)
CREATE OR REPLACE FUNCTION get_user_message_count(user_id uuid)
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT messages_count FROM profiles WHERE id = user_id;
$$;

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO profiles (id, plan, messages_count)
  VALUES (NEW.id, 'free', 0);
  RETURN NEW;
END;
$$;

-- Trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function to increment message count for free users
CREATE OR REPLACE FUNCTION increment_message_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only increment for free users
  IF get_user_plan(NEW.user_id) = 'free' THEN
    UPDATE profiles 
    SET messages_count = messages_count + 1,
        updated_at = now()
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;

-- Trigger to increment message count after capture insert
DROP TRIGGER IF EXISTS on_capture_created ON captures;
CREATE TRIGGER on_capture_created
  AFTER INSERT ON captures
  FOR EACH ROW EXECUTE FUNCTION increment_message_count();

-- Function to decrement message count when capture is deleted
CREATE OR REPLACE FUNCTION decrement_message_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only decrement for free users
  IF get_user_plan(OLD.user_id) = 'free' THEN
    UPDATE profiles 
    SET messages_count = GREATEST(0, messages_count - 1),
        updated_at = now()
    WHERE id = OLD.user_id;
  END IF;
  RETURN OLD;
END;
$$;

-- Trigger to decrement message count after capture delete
DROP TRIGGER IF EXISTS on_capture_deleted ON captures;
CREATE TRIGGER on_capture_deleted
  AFTER DELETE ON captures
  FOR EACH ROW EXECUTE FUNCTION decrement_message_count();

-- Update captures RLS policies to enforce plan limits
DROP POLICY IF EXISTS "Users can insert own captures" ON captures;
CREATE POLICY "Users can insert own captures"
  ON captures
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id AND (
      -- Pro users can save from anywhere
      get_user_plan(auth.uid()) = 'pro' OR
      -- Free users have restrictions
      (
        get_user_plan(auth.uid()) = 'free' AND
        get_user_message_count(auth.uid()) < 25 AND
        source_url LIKE 'https://chat.openai.com%'
      )
    )
  );

-- Update folders RLS policies to restrict to Pro users only
DROP POLICY IF EXISTS "Users can view own folders" ON folders;
CREATE POLICY "Users can view own folders"
  ON folders
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id AND
    get_user_plan(auth.uid()) = 'pro'
  );

DROP POLICY IF EXISTS "Users can insert own folders" ON folders;
CREATE POLICY "Users can insert own folders"
  ON folders
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id AND
    get_user_plan(auth.uid()) = 'pro'
  );

DROP POLICY IF EXISTS "Users can update own folders" ON folders;
CREATE POLICY "Users can update own folders"
  ON folders
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id AND
    get_user_plan(auth.uid()) = 'pro'
  );

DROP POLICY IF EXISTS "Users can delete own folders" ON folders;
CREATE POLICY "Users can delete own folders"
  ON folders
  FOR DELETE
  TO authenticated
  USING (
    auth.uid() = user_id AND
    get_user_plan(auth.uid()) = 'pro'
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_plan ON profiles(plan);
CREATE INDEX IF NOT EXISTS idx_profiles_messages_count ON profiles(messages_count);

-- Update the updated_at trigger for profiles
CREATE TRIGGER update_profiles_updated_at 
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();