-- Performance optimization functions for Text Vault scalability
-- This migration adds database functions to improve query performance

-- Function to get folder counts efficiently
CREATE OR REPLACE FUNCTION get_folder_counts(p_user_id UUID)
RETURNS TABLE(folder_id UUID, count BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.folder_id,
    COUNT(*) as count
  FROM captures c
  WHERE c.user_id = p_user_id 
    AND c.folder_id IS NOT NULL
  GROUP BY c.folder_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to search captures with full-text search
CREATE OR REPLACE FUNCTION search_captures(
  p_user_id UUID,
  p_search_term TEXT DEFAULT '',
  p_folder_id UUID DEFAULT NULL,
  p_start_date TIMESTAMPTZ DEFAULT NULL,
  p_end_date TIMESTAMPTZ DEFAULT NULL,
  p_limit INTEGER DEFAULT 20,
  p_offset INTEGER DEFAULT 0
)
RETURNS TABLE(
  id UUID,
  user_id UUID,
  title TEXT,
  content TEXT,
  source_url TEXT,
  folder_id UUID,
  tags TEXT[],
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  is_public BOOLEAN,
  public_id TEXT,
  total_count BIGINT
) AS $$
DECLARE
  total_rows BIGINT;
BEGIN
  -- Get total count first
  SELECT COUNT(*) INTO total_rows
  FROM captures c
  WHERE c.user_id = p_user_id
    AND (p_search_term = '' OR 
         to_tsvector('english', c.content || ' ' || c.title) @@ plainto_tsquery('english', p_search_term))
    AND (p_folder_id IS NULL OR c.folder_id = p_folder_id)
    AND (p_start_date IS NULL OR c.created_at >= p_start_date)
    AND (p_end_date IS NULL OR c.created_at <= p_end_date);

  -- Return paginated results with total count
  RETURN QUERY
  SELECT 
    c.id,
    c.user_id,
    c.title,
    c.content,
    c.source_url,
    c.folder_id,
    c.tags,
    c.created_at,
    c.updated_at,
    c.is_public,
    c.public_id,
    total_rows as total_count
  FROM captures c
  WHERE c.user_id = p_user_id
    AND (p_search_term = '' OR 
         to_tsvector('english', c.content || ' ' || c.title) @@ plainto_tsquery('english', p_search_term))
    AND (p_folder_id IS NULL OR c.folder_id = p_folder_id)
    AND (p_start_date IS NULL OR c.created_at >= p_start_date)
    AND (p_end_date IS NULL OR c.created_at <= p_end_date)
  ORDER BY c.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user statistics efficiently
CREATE OR REPLACE FUNCTION get_user_stats(p_user_id UUID)
RETURNS TABLE(
  total_captures BIGINT,
  captures_this_week BIGINT,
  total_tags BIGINT,
  total_folders BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*) FROM captures WHERE user_id = p_user_id) as total_captures,
    (SELECT COUNT(*) FROM captures 
     WHERE user_id = p_user_id 
       AND created_at >= NOW() - INTERVAL '7 days') as captures_this_week,
    (SELECT COUNT(DISTINCT unnest(tags)) FROM captures 
     WHERE user_id = p_user_id AND tags IS NOT NULL) as total_tags,
    (SELECT COUNT(*) FROM folders WHERE user_id = p_user_id) as total_folders;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION get_folder_counts(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION search_captures(UUID, TEXT, UUID, TIMESTAMPTZ, TIMESTAMPTZ, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_stats(UUID) TO authenticated;