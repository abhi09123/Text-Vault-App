-- Check current RLS policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check 
FROM pg_policies 
WHERE tablename = 'captures';

-- Drop existing UPDATE policy if it exists
DROP POLICY IF EXISTS "Users can update own captures" ON captures;

-- Create new UPDATE policy that allows users to update their own captures
CREATE POLICY "Users can update own captures" ON captures
  FOR UPDATE TO authenticated 
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Verify the policy was created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check 
FROM pg_policies 
WHERE tablename = 'captures' AND cmd = 'UPDATE';