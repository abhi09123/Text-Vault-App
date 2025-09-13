-- Re-enable RLS with proper policies for production security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create secure RLS policies that allow proper access
-- 1. Allow users to view their own profiles
CREATE POLICY "users_can_view_own_profile" ON profiles
  FOR SELECT TO authenticated 
  USING (auth.uid() = id);

-- 2. Allow users to insert their own profiles (for new signups)
CREATE POLICY "users_can_insert_own_profile" ON profiles
  FOR INSERT TO authenticated 
  WITH CHECK (auth.uid() = id);

-- 3. Allow users to update their own profiles (for upgrades)
CREATE POLICY "users_can_update_own_profile" ON profiles
  FOR UPDATE TO authenticated 
  USING (auth.uid() = id);

-- 4. Allow service role to bypass RLS (for webhooks and admin operations)
CREATE POLICY "service_role_full_access" ON profiles
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- 5. Allow anon users to insert profiles (for signup process)
CREATE POLICY "anon_can_insert_profiles" ON profiles
  FOR INSERT TO anon
  WITH CHECK (true);

-- Verify policies are created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'profiles'
ORDER BY policyname;