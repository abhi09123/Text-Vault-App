-- Check what triggers exist on profiles table
SELECT trigger_name, event_manipulation, action_statement, action_timing
FROM information_schema.triggers 
WHERE event_object_table = 'profiles';

-- Disable all triggers on profiles table temporarily
ALTER TABLE profiles DISABLE TRIGGER ALL;