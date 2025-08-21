-- Run these SQL commands in Supabase SQL Editor to apply performance improvements

-- 1. First, run the performance indexes migration
-- Copy and paste content from: supabase/migrations/20250127000001_performance_indexes.sql

-- 2. Then, run the performance functions migration  
-- Copy and paste content from: supabase/migrations/20250127000002_performance_functions.sql

-- 3. Verify indexes were created
SELECT 
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes 
WHERE tablename IN ('captures', 'folders', 'profiles')
  AND schemaname = 'public'
ORDER BY tablename, indexname;

-- 4. Test the new functions
SELECT * FROM get_user_stats('your-user-id-here'::UUID);
SELECT * FROM get_folder_counts('your-user-id-here'::UUID);

-- 5. Test full-text search performance
EXPLAIN ANALYZE 
SELECT * FROM captures 
WHERE user_id = 'your-user-id-here'::UUID
  AND to_tsvector('english', content) @@ plainto_tsquery('english', 'test search');

-- Expected improvements:
-- - Page load time: 2-3s → 500ms
-- - Search time: 1-2s → 200ms  
-- - Folder counts: 1s → 100ms
-- - Database queries: Reduced by 60%