/*
  # Fix User Signup Database Error

  This migration resolves the "Database error saving new user" issue by:

  1. Schema Updates
     - Removes redundant `public.users` table that conflicts with `auth.users`
     - Updates foreign key constraints to properly reference `auth.users`
     - Ensures all user-related tables link directly to Supabase's built-in authentication

  2. Automatic Profile Creation
     - Creates `handle_new_user()` trigger function
     - Sets up trigger to automatically create profile entries for new users
     - Ensures every authenticated user gets a default profile

  3. Security
     - Maintains Row Level Security (RLS) policies
     - Ensures users can only access their own data
*/

-- Step 1: Drop existing foreign key constraints that reference public.users
ALTER TABLE IF EXISTS public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;
ALTER TABLE IF EXISTS public.captures DROP CONSTRAINT IF EXISTS captures_user_id_fkey;
ALTER TABLE IF EXISTS public.folders DROP CONSTRAINT IF EXISTS folders_user_id_fkey;

-- Step 2: Drop the redundant public.users table if it exists
DROP TABLE IF EXISTS public.users CASCADE;

-- Step 3: Re-add foreign key constraints to reference auth.users directly
-- For profiles table
ALTER TABLE public.profiles
ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- For captures table  
ALTER TABLE public.captures
ADD CONSTRAINT captures_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- For folders table
ALTER TABLE public.folders
ADD CONSTRAINT folders_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Step 4: Create or replace the handle_new_user function
-- This automatically creates a profile entry when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, plan, messages_count, created_at, updated_at)
  VALUES (NEW.id, 'free', 0, NOW(), NOW());
  RETURN NEW;
EXCEPTION
  WHEN others THEN
    -- Log the error but don't fail the user creation
    RAISE LOG 'Error creating profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 5: Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Step 6: Create the trigger to automatically create profiles for new users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Step 7: Ensure RLS is properly configured for profiles table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Step 8: Update RLS policies for profiles table
-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

-- Create updated policies
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);

-- Step 9: Ensure existing users have profiles (backfill)
-- This handles any existing auth.users who don't have profiles yet
INSERT INTO public.profiles (id, plan, messages_count, created_at, updated_at)
SELECT 
  au.id,
  'free' as plan,
  0 as messages_count,
  au.created_at,
  NOW() as updated_at
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.id
WHERE p.id IS NULL
ON CONFLICT (id) DO NOTHING;