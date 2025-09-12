-- Test if we can access the specific profile
SELECT * FROM profiles WHERE id = '63482574-56e1-4604-918e-fa559373e994';

-- Check if the table is accessible via REST API
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'profiles';

-- Check current RLS policies (should be empty if disabled)
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'profiles';