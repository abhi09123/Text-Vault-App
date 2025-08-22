-- Enhanced Notebooks System Migration
-- This enhances the existing folders table into a full notebooks system

-- Add new columns to folders table (now notebooks)
ALTER TABLE folders ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES folders(id) ON DELETE CASCADE;
ALTER TABLE folders ADD COLUMN IF NOT EXISTS color VARCHAR(7) DEFAULT '#6366f1';
ALTER TABLE folders ADD COLUMN IF NOT EXISTS icon VARCHAR(50) DEFAULT '📁';
ALTER TABLE folders ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE folders ADD COLUMN IF NOT EXISTS template TEXT;
ALTER TABLE folders ADD COLUMN IF NOT EXISTS auto_tags TEXT[] DEFAULT '{}';
ALTER TABLE folders ADD COLUMN IF NOT EXISTS is_smart BOOLEAN DEFAULT false;
ALTER TABLE folders ADD COLUMN IF NOT EXISTS smart_rules JSONB;
ALTER TABLE folders ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

-- Create index for parent_id for better performance
CREATE INDEX IF NOT EXISTS idx_folders_parent_id ON folders(parent_id);
CREATE INDEX IF NOT EXISTS idx_folders_sort_order ON folders(sort_order);

-- Create notebook templates table
CREATE TABLE IF NOT EXISTS notebook_templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  icon VARCHAR(50) DEFAULT '📝',
  color VARCHAR(7) DEFAULT '#6366f1',
  template TEXT NOT NULL,
  auto_tags TEXT[] DEFAULT '{}',
  is_system BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Insert default notebook templates
INSERT INTO notebook_templates (name, description, icon, color, template, auto_tags, is_system) VALUES
('Meeting Notes', 'Template for meeting notes and action items', '🤝', '#3b82f6', '# Meeting: {title}

**Date:** {date}
**Attendees:** 

## Agenda


## Discussion


## Action Items
- [ ] 
- [ ] 

## Next Steps

', ARRAY['meeting', 'work'], true),

('Research Notes', 'Template for research and reference materials', '🔬', '#8b5cf6', '# {title}

**Source:** {url}
**Date:** {date}

## Key Points


## My Notes


## Related Links


## Tags
{tags}', ARRAY['research', 'reference'], true),

('Code Snippets', 'Template for code snippets and technical notes', '💻', '#10b981', '# {title}

**Language:** 
**Source:** {url}

## Description


## Code
```
{content}
```

## Usage


## Notes

', ARRAY['code', 'programming'], true),

('Recipe', 'Template for recipes and cooking notes', '🍳', '#f59e0b', '# {title}

**Prep Time:** 
**Cook Time:** 
**Servings:** 

## Ingredients


## Instructions


## Notes

', ARRAY['recipe', 'cooking'], true);

-- Create function to get notebook hierarchy
CREATE OR REPLACE FUNCTION get_notebook_path(notebook_id UUID)
RETURNS TEXT AS $$
DECLARE
  path TEXT := '';
  current_id UUID := notebook_id;
  current_name TEXT;
  parent_id UUID;
BEGIN
  WHILE current_id IS NOT NULL LOOP
    SELECT name, parent_id INTO current_name, parent_id
    FROM folders 
    WHERE id = current_id;
    
    IF current_name IS NULL THEN
      EXIT;
    END IF;
    
    IF path = '' THEN
      path := current_name;
    ELSE
      path := current_name || ' → ' || path;
    END IF;
    
    current_id := parent_id;
  END LOOP;
  
  RETURN path;
END;
$$ LANGUAGE plpgsql;

-- Create function to suggest notebook based on content
CREATE OR REPLACE FUNCTION suggest_notebook(content_text TEXT, source_url TEXT DEFAULT NULL)
RETURNS TABLE(notebook_id UUID, notebook_name TEXT, confidence FLOAT) AS $$
BEGIN
  RETURN QUERY
  WITH content_analysis AS (
    SELECT 
      f.id,
      f.name,
      CASE 
        -- Meeting-related content
        WHEN content_text ILIKE '%meeting%' OR content_text ILIKE '%agenda%' OR content_text ILIKE '%action item%' THEN 0.9
        -- Code-related content
        WHEN content_text ILIKE '%function%' OR content_text ILIKE '%class%' OR content_text ILIKE '%import%' OR content_text ILIKE '%def %' THEN 0.8
        -- Recipe-related content
        WHEN content_text ILIKE '%recipe%' OR content_text ILIKE '%ingredients%' OR content_text ILIKE '%cooking%' THEN 0.8
        -- Research-related content
        WHEN content_text ILIKE '%research%' OR content_text ILIKE '%study%' OR content_text ILIKE '%analysis%' THEN 0.7
        -- URL-based suggestions
        WHEN source_url ILIKE '%github.com%' THEN 0.8
        WHEN source_url ILIKE '%stackoverflow.com%' THEN 0.8
        WHEN source_url ILIKE '%medium.com%' THEN 0.7
        ELSE 0.3
      END as confidence_score
    FROM folders f
    WHERE f.name IN ('Meeting Notes', 'Code Snippets', 'Recipe', 'Research Notes')
  )
  SELECT 
    ca.id as notebook_id,
    ca.name as notebook_name,
    ca.confidence_score as confidence
  FROM content_analysis ca
  WHERE ca.confidence_score > 0.5
  ORDER BY ca.confidence_score DESC
  LIMIT 3;
END;
$$ LANGUAGE plpgsql;

-- Update RLS policies for enhanced folders
DROP POLICY IF EXISTS "Users can view own folders" ON folders;
DROP POLICY IF EXISTS "Users can insert own folders" ON folders;
DROP POLICY IF EXISTS "Users can update own folders" ON folders;
DROP POLICY IF EXISTS "Users can delete own folders" ON folders;

CREATE POLICY "Users can view own notebooks" ON folders
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own notebooks" ON folders
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own notebooks" ON folders
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own notebooks" ON folders
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Enable RLS on notebook_templates
ALTER TABLE notebook_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view system templates" ON notebook_templates
  FOR SELECT USING (is_system = true);

-- Create triggers for updated_at
CREATE TRIGGER update_notebook_templates_updated_at BEFORE UPDATE ON notebook_templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- MIGRATION: Handle existing folders and captures
-- Update existing folders to have notebook properties
UPDATE folders 
SET 
  color = CASE 
    WHEN LOWER(name) LIKE '%meeting%' THEN '#3b82f6'
    WHEN LOWER(name) LIKE '%code%' OR LOWER(name) LIKE '%programming%' THEN '#10b981'
    WHEN LOWER(name) LIKE '%research%' OR LOWER(name) LIKE '%study%' THEN '#8b5cf6'
    WHEN LOWER(name) LIKE '%recipe%' OR LOWER(name) LIKE '%cooking%' THEN '#f59e0b'
    ELSE '#6366f1'
  END,
  icon = CASE 
    WHEN LOWER(name) LIKE '%meeting%' THEN '🤝'
    WHEN LOWER(name) LIKE '%code%' OR LOWER(name) LIKE '%programming%' THEN '💻'
    WHEN LOWER(name) LIKE '%research%' OR LOWER(name) LIKE '%study%' THEN '🔬'
    WHEN LOWER(name) LIKE '%recipe%' OR LOWER(name) LIKE '%cooking%' THEN '🍳'
    WHEN LOWER(name) LIKE '%work%' THEN '💼'
    WHEN LOWER(name) LIKE '%personal%' THEN '🏠'
    WHEN LOWER(name) LIKE '%project%' THEN '📋'
    ELSE '📁'
  END,
  auto_tags = CASE 
    WHEN LOWER(name) LIKE '%meeting%' THEN ARRAY['meeting', 'work']
    WHEN LOWER(name) LIKE '%code%' OR LOWER(name) LIKE '%programming%' THEN ARRAY['code', 'programming']
    WHEN LOWER(name) LIKE '%research%' OR LOWER(name) LIKE '%study%' THEN ARRAY['research', 'reference']
    WHEN LOWER(name) LIKE '%recipe%' OR LOWER(name) LIKE '%cooking%' THEN ARRAY['recipe', 'cooking']
    ELSE ARRAY[]::TEXT[]
  END,
  sort_order = CASE 
    WHEN LOWER(name) LIKE '%meeting%' THEN 1
    WHEN LOWER(name) LIKE '%work%' THEN 2
    WHEN LOWER(name) LIKE '%code%' OR LOWER(name) LIKE '%programming%' THEN 3
    WHEN LOWER(name) LIKE '%research%' OR LOWER(name) LIKE '%study%' THEN 4
    WHEN LOWER(name) LIKE '%personal%' THEN 5
    ELSE 10
  END
WHERE color IS NULL OR color = '#6366f1';

-- Function to migrate existing captures to appropriate notebooks
CREATE OR REPLACE FUNCTION migrate_existing_captures()
RETURNS INTEGER AS $$
DECLARE
  capture_record RECORD;
  suggested_folder_id UUID;
  migrated_count INTEGER := 0;
BEGIN
  -- Process captures that don't have a folder assigned
  FOR capture_record IN 
    SELECT id, content, source_url, tags, user_id
    FROM captures 
    WHERE folder_id IS NULL
  LOOP
    -- Try to find or create appropriate notebook
    suggested_folder_id := NULL;
    
    -- Check for meeting content
    IF capture_record.content ILIKE '%meeting%' OR 
       capture_record.content ILIKE '%agenda%' OR 
       capture_record.content ILIKE '%action item%' THEN
      
      SELECT id INTO suggested_folder_id 
      FROM folders 
      WHERE user_id = capture_record.user_id 
        AND (LOWER(name) LIKE '%meeting%' OR name = 'Meeting Notes')
      LIMIT 1;
      
      -- Create Meeting Notes folder if it doesn't exist
      IF suggested_folder_id IS NULL THEN
        INSERT INTO folders (name, user_id, color, icon, auto_tags, sort_order)
        VALUES ('Meeting Notes', capture_record.user_id, '#3b82f6', '🤝', ARRAY['meeting', 'work'], 1)
        RETURNING id INTO suggested_folder_id;
      END IF;
      
    -- Check for code content
    ELSIF capture_record.content ILIKE '%function%' OR 
          capture_record.content ILIKE '%class%' OR 
          capture_record.content ILIKE '%import%' OR
          capture_record.source_url ILIKE '%github.com%' OR
          capture_record.source_url ILIKE '%stackoverflow.com%' THEN
      
      SELECT id INTO suggested_folder_id 
      FROM folders 
      WHERE user_id = capture_record.user_id 
        AND (LOWER(name) LIKE '%code%' OR name = 'Code Snippets')
      LIMIT 1;
      
      -- Create Code Snippets folder if it doesn't exist
      IF suggested_folder_id IS NULL THEN
        INSERT INTO folders (name, user_id, color, icon, auto_tags, sort_order)
        VALUES ('Code Snippets', capture_record.user_id, '#10b981', '💻', ARRAY['code', 'programming'], 3)
        RETURNING id INTO suggested_folder_id;
      END IF;
      
    -- Check for recipe content
    ELSIF capture_record.content ILIKE '%recipe%' OR 
          capture_record.content ILIKE '%ingredients%' OR 
          capture_record.content ILIKE '%cooking%' THEN
      
      SELECT id INTO suggested_folder_id 
      FROM folders 
      WHERE user_id = capture_record.user_id 
        AND (LOWER(name) LIKE '%recipe%' OR name = 'Recipes')
      LIMIT 1;
      
      -- Create Recipes folder if it doesn't exist
      IF suggested_folder_id IS NULL THEN
        INSERT INTO folders (name, user_id, color, icon, auto_tags, sort_order)
        VALUES ('Recipes', capture_record.user_id, '#f59e0b', '🍳', ARRAY['recipe', 'cooking'], 6)
        RETURNING id INTO suggested_folder_id;
      END IF;
      
    -- Check for research content
    ELSIF capture_record.content ILIKE '%research%' OR 
          capture_record.content ILIKE '%study%' OR 
          capture_record.content ILIKE '%analysis%' OR
          capture_record.source_url ILIKE '%medium.com%' OR
          capture_record.source_url ILIKE '%wikipedia.org%' THEN
      
      SELECT id INTO suggested_folder_id 
      FROM folders 
      WHERE user_id = capture_record.user_id 
        AND (LOWER(name) LIKE '%research%' OR name = 'Research Notes')
      LIMIT 1;
      
      -- Create Research Notes folder if it doesn't exist
      IF suggested_folder_id IS NULL THEN
        INSERT INTO folders (name, user_id, color, icon, auto_tags, sort_order)
        VALUES ('Research Notes', capture_record.user_id, '#8b5cf6', '🔬', ARRAY['research', 'reference'], 4)
        RETURNING id INTO suggested_folder_id;
      END IF;
    END IF;
    
    -- Update the capture with suggested folder
    IF suggested_folder_id IS NOT NULL THEN
      UPDATE captures 
      SET folder_id = suggested_folder_id
      WHERE id = capture_record.id;
      
      migrated_count := migrated_count + 1;
    END IF;
  END LOOP;
  
  RETURN migrated_count;
END;
$$ LANGUAGE plpgsql;

-- Run the migration for existing captures
SELECT migrate_existing_captures() as migrated_captures_count;

-- Clean up the migration function
DROP FUNCTION migrate_existing_captures();

-- Add enhanced tags to existing captures based on source URLs
UPDATE captures 
SET tags = COALESCE(tags, ARRAY[]::TEXT[]) || 
  CASE 
    WHEN source_url ILIKE '%github.com%' THEN ARRAY['github', 'code']
    WHEN source_url ILIKE '%stackoverflow.com%' THEN ARRAY['stackoverflow', 'programming']
    WHEN source_url ILIKE '%medium.com%' THEN ARRAY['medium', 'article']
    WHEN source_url ILIKE '%twitter.com%' OR source_url ILIKE '%x.com%' THEN ARRAY['twitter', 'social']
    WHEN source_url ILIKE '%chatgpt.com%' THEN ARRAY['chatgpt', 'ai']
    WHEN source_url ILIKE '%claude.ai%' THEN ARRAY['claude', 'ai']
    WHEN source_url ILIKE '%youtube.com%' THEN ARRAY['youtube', 'video']
    WHEN source_url ILIKE '%linkedin.com%' THEN ARRAY['linkedin', 'professional']
    WHEN source_url ILIKE '%reddit.com%' THEN ARRAY['reddit', 'discussion']
    WHEN source_url ILIKE '%wikipedia.org%' THEN ARRAY['wikipedia', 'reference']
    ELSE ARRAY[]::TEXT[]
  END
WHERE source_url IS NOT NULL 
  AND (tags IS NULL OR NOT (tags && ARRAY['github', 'stackoverflow', 'medium', 'twitter', 'chatgpt', 'claude', 'youtube', 'linkedin', 'reddit', 'wikipedia']));

-- Create a summary view for users to see migration results
CREATE OR REPLACE VIEW migration_summary AS
SELECT 
  'Total Folders Upgraded' as item,
  COUNT(*) as count
FROM folders
WHERE icon != '📁'
UNION ALL
SELECT 
  'Captures Auto-Organized' as item,
  COUNT(*) as count
FROM captures
WHERE folder_id IS NOT NULL
UNION ALL
SELECT 
  'Enhanced Tags Added' as item,
  COUNT(*) as count
FROM captures
WHERE array_length(tags, 1) > 0;

-- Show migration results
SELECT * FROM migration_summary;

-- Clean up the view
DROP VIEW migration_summary;