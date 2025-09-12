-- Check for any database functions that might be making HTTP calls
SELECT 
  routine_name,
  routine_definition
FROM information_schema.routines 
WHERE routine_type = 'FUNCTION' 
  AND routine_schema = 'public'
  AND routine_definition LIKE '%http%';

-- Check for triggers that might be calling HTTP functions
SELECT 
  trigger_name,
  action_statement,
  event_object_table
FROM information_schema.triggers 
WHERE action_statement LIKE '%http%';