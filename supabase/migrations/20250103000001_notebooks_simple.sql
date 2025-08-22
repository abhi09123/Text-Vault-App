-- Enhanced Notebooks System Migration (Simple Version)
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

-- Create indexes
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

-- Insert templates (only if table is empty)
INSERT INTO notebook_templates (name, description, icon, color, template, auto_tags, is_system)
SELECT * FROM (VALUES
  ('Meeting Notes', 'Template for meeting notes', '🤝', '#3b82f6', '# Meeting: {title}

**Date:** {date}
**Attendees:** 

## Agenda

## Action Items
- [ ] 

', ARRAY['meeting', 'work'], true),
  ('Code Snippets', 'Template for code snippets', '💻', '#10b981', '# {title}

**Language:** 
**Source:** {url}

## Code
```
{content}
```

', ARRAY['code', 'programming'], true)
) AS v(name, description, icon, color, template, auto_tags, is_system)
WHERE NOT EXISTS (SELECT 1 FROM notebook_templates WHERE is_system = true);

-- Update existing folders with notebook properties
UPDATE folders 
SET 
  color = CASE 
    WHEN LOWER(name) LIKE '%meeting%' THEN '#3b82f6'
    WHEN LOWER(name) LIKE '%code%' THEN '#10b981'
    WHEN LOWER(name) LIKE '%work%' THEN '#6366f1'
    ELSE '#6366f1'
  END,
  icon = CASE 
    WHEN LOWER(name) LIKE '%meeting%' THEN '🤝'
    WHEN LOWER(name) LIKE '%code%' THEN '💻'
    WHEN LOWER(name) LIKE '%work%' THEN '💼'
    ELSE '📁'
  END,
  sort_order = 0
WHERE color IS NULL;

-- Enable RLS on notebook_templates if not already enabled
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'notebook_templates' 
    AND policyname = 'Anyone can view system templates'
  ) THEN
    ALTER TABLE notebook_templates ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Anyone can view system templates" ON notebook_templates
      FOR SELECT USING (is_system = true);
  END IF;
END $$;