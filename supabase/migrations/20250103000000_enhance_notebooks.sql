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