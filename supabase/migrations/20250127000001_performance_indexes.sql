-- Performance optimization indexes for Text Vault scalability
-- This migration adds indexes to improve query performance at scale

-- Full-text search index for content
CREATE INDEX IF NOT EXISTS idx_captures_content_fts 
ON captures USING gin(to_tsvector('english', content));

-- Full-text search index for title
CREATE INDEX IF NOT EXISTS idx_captures_title_fts 
ON captures USING gin(to_tsvector('english', title));

-- Composite index for user + created_at (most common query pattern)
CREATE INDEX IF NOT EXISTS idx_captures_user_created 
ON captures(user_id, created_at DESC);

-- Composite index for user + folder (folder filtering)
CREATE INDEX IF NOT EXISTS idx_captures_user_folder 
ON captures(user_id, folder_id) WHERE folder_id IS NOT NULL;

-- Index for public captures (for public sharing feature)
CREATE INDEX IF NOT EXISTS idx_captures_public 
ON captures(is_public, created_at DESC) WHERE is_public = true;

-- Composite index for user + tags (tag filtering)
CREATE INDEX IF NOT EXISTS idx_captures_user_tags 
ON captures(user_id) WHERE tags IS NOT NULL AND array_length(tags, 1) > 0;

-- Index for source URL filtering
CREATE INDEX IF NOT EXISTS idx_captures_source_url 
ON captures(user_id, source_url) WHERE source_url IS NOT NULL;

-- Folders performance indexes
CREATE INDEX IF NOT EXISTS idx_folders_user_name 
ON folders(user_id, name);

CREATE INDEX IF NOT EXISTS idx_folders_parent 
ON folders(parent_id) WHERE parent_id IS NOT NULL;

-- Profiles performance indexes  
CREATE INDEX IF NOT EXISTS idx_profiles_plan 
ON profiles(plan, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_profiles_active 
ON profiles(is_active, sub_expires_at) WHERE is_active = true;