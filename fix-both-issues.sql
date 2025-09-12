-- Fix HTTP extension issue
CREATE EXTENSION IF NOT EXISTS http WITH SCHEMA extensions;

-- Completely disable RLS and remove all policies
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "profiles_delete_policy" ON profiles;
DROP POLICY IF EXISTS "profiles_insert_policy" ON profiles;
DROP POLICY IF EXISTS "profiles_select_policy" ON profiles;
DROP POLICY IF EXISTS "profiles_update_policy" ON profiles;

-- Check if profile exists for this user
SELECT 'Profile exists' as status, * FROM profiles WHERE id = '63482574-56e1-4604-918e-fa559373e994';