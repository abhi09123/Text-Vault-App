-- Debug and fix the trigger issues

-- 1. Check if trigger exists and is active
SELECT 
    trigger_name,
    event_manipulation,
    action_timing,
    action_statement
FROM information_schema.triggers 
WHERE trigger_name LIKE '%auto_organize%';

-- 2. Drop and recreate everything properly
DROP TRIGGER IF EXISTS auto_organize_capture_trigger ON captures;
DROP FUNCTION IF EXISTS auto_organize_capture() CASCADE;
DROP FUNCTION IF EXISTS generate_smart_tags(text, text) CASCADE;
DROP FUNCTION IF EXISTS create_smart_notebook(uuid, text, text) CASCADE;

-- 3. Create smart tags function that actually works
CREATE OR REPLACE FUNCTION generate_smart_tags(content_text TEXT, source_url TEXT DEFAULT NULL)
RETURNS TEXT[] AS $$
DECLARE
  tags TEXT[] := ARRAY[]::TEXT[];
  content_lower TEXT := LOWER(COALESCE(content_text, ''));
  url_lower TEXT := LOWER(COALESCE(source_url, ''));
BEGIN
  -- Content-based tags
  IF content_lower LIKE '%meeting%' OR content_lower LIKE '%agenda%' OR content_lower LIKE '%action%' THEN
    tags := array_cat(tags, ARRAY['meeting', 'work']);
  END IF;
  
  IF content_lower LIKE '%function%' OR content_lower LIKE '%class%' OR content_lower LIKE '%code%' OR content_lower LIKE '%import%' THEN
    tags := array_cat(tags, ARRAY['code', 'programming']);
  END IF;
  
  IF content_lower LIKE '%recipe%' OR content_lower LIKE '%ingredients%' OR content_lower LIKE '%cooking%' THEN
    tags := array_cat(tags, ARRAY['recipe', 'cooking']);
  END IF;
  
  IF content_lower LIKE '%research%' OR content_lower LIKE '%study%' OR content_lower LIKE '%analysis%' THEN
    tags := array_cat(tags, ARRAY['research', 'study']);
  END IF;
  
  -- URL-based tags
  IF url_lower LIKE '%github.com%' THEN
    tags := array_cat(tags, ARRAY['github', 'code']);
  END IF;
  
  IF url_lower LIKE '%stackoverflow.com%' THEN
    tags := array_cat(tags, ARRAY['stackoverflow', 'programming']);
  END IF;
  
  IF url_lower LIKE '%chatgpt.com%' OR url_lower LIKE '%openai.com%' THEN
    tags := array_cat(tags, ARRAY['chatgpt', 'ai']);
  END IF;
  
  IF url_lower LIKE '%medium.com%' THEN
    tags := array_cat(tags, ARRAY['medium', 'article']);
  END IF;
  
  -- Remove duplicates
  IF array_length(tags, 1) > 0 THEN
    SELECT ARRAY_AGG(DISTINCT tag) INTO tags FROM UNNEST(tags) AS tag;
  END IF;
  
  RETURN COALESCE(tags, ARRAY[]::TEXT[]);
END;
$$ LANGUAGE plpgsql;

-- 4. Create notebook function that actually works
CREATE OR REPLACE FUNCTION create_smart_notebook(user_id_param UUID, content_text TEXT, source_url TEXT DEFAULT NULL)
RETURNS UUID AS $$
DECLARE
  notebook_id UUID;
  content_lower TEXT := LOWER(COALESCE(content_text, ''));
  url_lower TEXT := LOWER(COALESCE(source_url, ''));
BEGIN
  -- Meeting content
  IF content_lower LIKE '%meeting%' OR content_lower LIKE '%agenda%' OR content_lower LIKE '%action%' THEN
    SELECT id INTO notebook_id FROM folders WHERE user_id = user_id_param AND name = 'Meeting Notes';
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, sort_order, description)
      VALUES ('Meeting Notes', user_id_param, '#3b82f6', '🤝', 1, 'Auto-created for meetings')
      RETURNING id INTO notebook_id;
    END IF;
    RETURN notebook_id;
  END IF;
  
  -- Code content
  IF content_lower LIKE '%function%' OR content_lower LIKE '%class%' OR content_lower LIKE '%code%' OR 
     url_lower LIKE '%github.com%' OR url_lower LIKE '%stackoverflow.com%' THEN
    SELECT id INTO notebook_id FROM folders WHERE user_id = user_id_param AND name = 'Code Snippets';
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, sort_order, description)
      VALUES ('Code Snippets', user_id_param, '#10b981', '💻', 3, 'Auto-created for code')
      RETURNING id INTO notebook_id;
    END IF;
    RETURN notebook_id;
  END IF;
  
  -- Recipe content
  IF content_lower LIKE '%recipe%' OR content_lower LIKE '%ingredients%' OR content_lower LIKE '%cooking%' THEN
    SELECT id INTO notebook_id FROM folders WHERE user_id = user_id_param AND name = 'Recipes';
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, sort_order, description)
      VALUES ('Recipes', user_id_param, '#f59e0b', '🍳', 6, 'Auto-created for recipes')
      RETURNING id INTO notebook_id;
    END IF;
    RETURN notebook_id;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- 5. Create the main trigger function
CREATE OR REPLACE FUNCTION auto_organize_capture()
RETURNS TRIGGER AS $$
DECLARE
  smart_tags TEXT[];
  suggested_notebook_id UUID;
BEGIN
  -- Generate smart tags
  smart_tags := generate_smart_tags(NEW.content, NEW.source_url);
  
  -- Add smart tags to existing tags
  IF array_length(smart_tags, 1) > 0 THEN
    NEW.tags := (
      SELECT ARRAY_AGG(DISTINCT tag) 
      FROM UNNEST(COALESCE(NEW.tags, ARRAY[]::TEXT[]) || smart_tags) AS tag
    );
  END IF;
  
  -- Auto-create notebook if none specified
  IF NEW.folder_id IS NULL THEN
    suggested_notebook_id := create_smart_notebook(NEW.user_id, NEW.content, NEW.source_url);
    IF suggested_notebook_id IS NOT NULL THEN
      NEW.folder_id := suggested_notebook_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 6. Create the trigger
CREATE TRIGGER auto_organize_capture_trigger
  BEFORE INSERT ON captures
  FOR EACH ROW EXECUTE FUNCTION auto_organize_capture();

-- 7. Test the functions
SELECT 'Testing smart tags:' as test;
SELECT generate_smart_tags('This is a meeting agenda with action items', 'https://example.com') as meeting_tags;
SELECT generate_smart_tags('function myCode() { return true; }', 'https://github.com/user/repo') as code_tags;