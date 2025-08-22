-- Fix Auto-Tagging and Smart Notebooks
-- This script fixes both issues: single tag limitation and missing auto-organization

-- 1. Enhanced Auto-Tagging Function (Multiple Tags)
CREATE OR REPLACE FUNCTION generate_smart_tags(content_text TEXT, source_url TEXT DEFAULT NULL)
RETURNS TEXT[] AS $$
DECLARE
  tags TEXT[] := ARRAY[]::TEXT[];
  content_lower TEXT := LOWER(content_text);
  url_lower TEXT := COALESCE(LOWER(source_url), '');
BEGIN
  -- Content-based tags
  IF content_lower LIKE '%meeting%' OR content_lower LIKE '%agenda%' OR content_lower LIKE '%action item%' THEN
    tags := tags || ARRAY['meeting', 'work'];
  END IF;
  
  IF content_lower LIKE '%function%' OR content_lower LIKE '%class%' OR content_lower LIKE '%import%' OR content_lower LIKE '%def %' THEN
    tags := tags || ARRAY['code', 'programming'];
  END IF;
  
  IF content_lower LIKE '%recipe%' OR content_lower LIKE '%ingredients%' OR content_lower LIKE '%cooking%' THEN
    tags := tags || ARRAY['recipe', 'cooking', 'food'];
  END IF;
  
  IF content_lower LIKE '%research%' OR content_lower LIKE '%study%' OR content_lower LIKE '%analysis%' THEN
    tags := tags || ARRAY['research', 'reference', 'study'];
  END IF;
  
  IF content_lower LIKE '%todo%' OR content_lower LIKE '%task%' OR content_lower LIKE '%reminder%' THEN
    tags := tags || ARRAY['todo', 'task', 'productivity'];
  END IF;
  
  IF content_lower LIKE '%note%' OR content_lower LIKE '%notes%' THEN
    tags := tags || ARRAY['notes'];
  END IF;
  
  IF content_lower LIKE '%idea%' OR content_lower LIKE '%brainstorm%' THEN
    tags := tags || ARRAY['idea', 'creative'];
  END IF;
  
  -- URL-based tags
  IF url_lower LIKE '%github.com%' THEN
    tags := tags || ARRAY['github', 'code', 'development'];
  END IF;
  
  IF url_lower LIKE '%stackoverflow.com%' THEN
    tags := tags || ARRAY['stackoverflow', 'programming', 'help'];
  END IF;
  
  IF url_lower LIKE '%medium.com%' THEN
    tags := tags || ARRAY['medium', 'article', 'reading'];
  END IF;
  
  IF url_lower LIKE '%twitter.com%' OR url_lower LIKE '%x.com%' THEN
    tags := tags || ARRAY['twitter', 'social', 'news'];
  END IF;
  
  IF url_lower LIKE '%chatgpt.com%' OR url_lower LIKE '%openai.com%' THEN
    tags := tags || ARRAY['chatgpt', 'ai', 'assistant'];
  END IF;
  
  IF url_lower LIKE '%claude.ai%' THEN
    tags := tags || ARRAY['claude', 'ai', 'assistant'];
  END IF;
  
  IF url_lower LIKE '%youtube.com%' THEN
    tags := tags || ARRAY['youtube', 'video', 'learning'];
  END IF;
  
  IF url_lower LIKE '%linkedin.com%' THEN
    tags := tags || ARRAY['linkedin', 'professional', 'networking'];
  END IF;
  
  IF url_lower LIKE '%reddit.com%' THEN
    tags := tags || ARRAY['reddit', 'discussion', 'community'];
  END IF;
  
  IF url_lower LIKE '%wikipedia.org%' THEN
    tags := tags || ARRAY['wikipedia', 'reference', 'knowledge'];
  END IF;
  
  -- Remove duplicates and return
  SELECT ARRAY_AGG(DISTINCT tag) INTO tags FROM UNNEST(tags) AS tag;
  
  RETURN COALESCE(tags, ARRAY[]::TEXT[]);
END;
$$ LANGUAGE plpgsql;

-- 2. Auto-Create Notebook Function
CREATE OR REPLACE FUNCTION auto_create_notebook(user_id_param UUID, content_text TEXT, source_url TEXT DEFAULT NULL)
RETURNS UUID AS $$
DECLARE
  notebook_id UUID;
  content_lower TEXT := LOWER(content_text);
  url_lower TEXT := COALESCE(LOWER(source_url), '');
BEGIN
  -- Check for meeting content
  IF content_lower LIKE '%meeting%' OR content_lower LIKE '%agenda%' OR content_lower LIKE '%action item%' THEN
    SELECT id INTO notebook_id FROM folders 
    WHERE user_id = user_id_param AND name = 'Meeting Notes';
    
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, auto_tags, sort_order, description)
      VALUES ('Meeting Notes', user_id_param, '#3b82f6', '🤝', ARRAY['meeting', 'work'], 1, 'Automatically created for meeting-related content')
      RETURNING id INTO notebook_id;
    END IF;
    
    RETURN notebook_id;
  END IF;
  
  -- Check for code content
  IF content_lower LIKE '%function%' OR content_lower LIKE '%class%' OR content_lower LIKE '%import%' OR 
     content_lower LIKE '%def %' OR url_lower LIKE '%github.com%' OR url_lower LIKE '%stackoverflow.com%' THEN
    SELECT id INTO notebook_id FROM folders 
    WHERE user_id = user_id_param AND name = 'Code Snippets';
    
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, auto_tags, sort_order, description)
      VALUES ('Code Snippets', user_id_param, '#10b981', '💻', ARRAY['code', 'programming'], 3, 'Automatically created for code-related content')
      RETURNING id INTO notebook_id;
    END IF;
    
    RETURN notebook_id;
  END IF;
  
  -- Check for recipe content
  IF content_lower LIKE '%recipe%' OR content_lower LIKE '%ingredients%' OR content_lower LIKE '%cooking%' THEN
    SELECT id INTO notebook_id FROM folders 
    WHERE user_id = user_id_param AND name = 'Recipes';
    
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, auto_tags, sort_order, description)
      VALUES ('Recipes', user_id_param, '#f59e0b', '🍳', ARRAY['recipe', 'cooking'], 6, 'Automatically created for recipe content')
      RETURNING id INTO notebook_id;
    END IF;
    
    RETURN notebook_id;
  END IF;
  
  -- Check for research content
  IF content_lower LIKE '%research%' OR content_lower LIKE '%study%' OR content_lower LIKE '%analysis%' OR
     url_lower LIKE '%medium.com%' OR url_lower LIKE '%wikipedia.org%' THEN
    SELECT id INTO notebook_id FROM folders 
    WHERE user_id = user_id_param AND name = 'Research Notes';
    
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, auto_tags, sort_order, description)
      VALUES ('Research Notes', user_id_param, '#8b5cf6', '🔬', ARRAY['research', 'reference'], 4, 'Automatically created for research content')
      RETURNING id INTO notebook_id;
    END IF;
    
    RETURN notebook_id;
  END IF;
  
  -- Default: return NULL (no auto-organization)
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- 3. Auto-Organization Trigger Function
CREATE OR REPLACE FUNCTION auto_organize_capture()
RETURNS TRIGGER AS $$
DECLARE
  smart_tags TEXT[];
  suggested_notebook_id UUID;
BEGIN
  -- Generate smart tags
  smart_tags := generate_smart_tags(NEW.content, NEW.source_url);
  
  -- Merge with existing tags (avoid duplicates)
  NEW.tags := (
    SELECT ARRAY_AGG(DISTINCT tag) 
    FROM UNNEST(COALESCE(NEW.tags, ARRAY[]::TEXT[]) || smart_tags) AS tag
  );
  
  -- Auto-create and assign notebook if none specified
  IF NEW.folder_id IS NULL THEN
    suggested_notebook_id := auto_create_notebook(NEW.user_id, NEW.content, NEW.source_url);
    IF suggested_notebook_id IS NOT NULL THEN
      NEW.folder_id := suggested_notebook_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. Create the trigger
DROP TRIGGER IF EXISTS auto_organize_capture_trigger ON captures;
CREATE TRIGGER auto_organize_capture_trigger
  BEFORE INSERT ON captures
  FOR EACH ROW EXECUTE FUNCTION auto_organize_capture();

-- 5. Update existing captures with enhanced tags (one-time migration)
UPDATE captures 
SET tags = generate_smart_tags(content, source_url)
WHERE array_length(tags, 1) IS NULL OR array_length(tags, 1) <= 1;

-- 6. Test the functions (optional - shows what would happen)
-- SELECT generate_smart_tags('This is a meeting agenda with action items', 'https://example.com');
-- SELECT generate_smart_tags('function myCode() { return true; }', 'https://github.com/user/repo');