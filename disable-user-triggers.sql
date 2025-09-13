-- Check what triggers exist on profiles table
SELECT trigger_name, event_manipulation, action_statement, action_timing
FROM information_schema.triggers 
WHERE event_object_table = 'profiles';

-- Disable only user-defined triggers (not system triggers)
ALTER TABLE profiles DISABLE TRIGGER USER;