-- Fix RLS policies for profiles table
DROP POLICY IF EXISTS "Users can update own profiles" ON profiles;

CREATE POLICY "Users can update own profiles" ON profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);