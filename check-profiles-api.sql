-- Check if profiles table is exposed to REST API
SELECT * FROM pg_tables WHERE tablename = 'profiles';

-- Check table structure
\d profiles;

-- Check if there are any triggers on profiles table
SELECT trigger_name, event_manipulation, action_statement 
FROM information_schema.triggers 
WHERE event_object_table = 'profiles';