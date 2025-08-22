-- Test Auto-Tagging and Smart Notebooks
-- Run this after applying the fix to test the functionality

-- Test 1: Smart Tags Generation
SELECT 'Testing Smart Tags Generation' as test_name;
SELECT generate_smart_tags('This is a meeting agenda with action items for our project', 'https://example.com') as meeting_tags;
SELECT generate_smart_tags('function myCode() { return true; }', 'https://github.com/user/repo') as code_tags;
SELECT generate_smart_tags('Recipe for chocolate cake with ingredients and cooking instructions', 'https://food.com') as recipe_tags;
SELECT generate_smart_tags('Research study on machine learning analysis', 'https://medium.com/article') as research_tags;

-- Test 2: Auto-Create Notebook Function
SELECT 'Testing Auto-Create Notebook Function' as test_name;
-- Note: Replace 'your-user-id-here' with an actual user ID from your auth.users table
-- SELECT auto_create_notebook('your-user-id-here', 'This is a meeting agenda', 'https://example.com') as meeting_notebook_id;

-- Test 3: Check if trigger is active
SELECT 'Checking Trigger Status' as test_name;
SELECT 
  trigger_name,
  event_manipulation,
  action_timing,
  action_statement
FROM information_schema.triggers 
WHERE trigger_name = 'auto_organize_capture_trigger';

-- Test 4: View existing notebooks with enhanced properties
SELECT 'Current Notebooks' as test_name;
SELECT 
  name,
  color,
  icon,
  auto_tags,
  description,
  sort_order
FROM folders 
ORDER BY sort_order, name;

-- Test 5: Sample capture insert (commented out - uncomment and modify for testing)
-- INSERT INTO captures (title, content, source_url, user_id) 
-- VALUES ('Test Meeting', 'Meeting agenda with action items', 'https://example.com', 'your-user-id-here');

-- Test 6: Check recent captures with tags
SELECT 'Recent Captures with Tags' as test_name;
SELECT 
  title,
  tags,
  folder_id,
  created_at
FROM captures 
ORDER BY created_at DESC 
LIMIT 5;