-- Drop ALL versions of the function with different signatures
DROP FUNCTION IF EXISTS auto_create_notebook(UUID, TEXT, TEXT) CASCADE;
DROP FUNCTION IF EXISTS auto_create_notebook(UUID, TEXT) CASCADE;
DROP FUNCTION IF EXISTS auto_create_notebook CASCADE;

-- Create single version with unique signature
CREATE FUNCTION auto_create_notebook_unique(user_id_param UUID, content_text TEXT, source_url TEXT DEFAULT NULL)
RETURNS UUID AS $$
DECLARE
  notebook_id UUID;
  content_lower TEXT := LOWER(content_text);
BEGIN
  IF content_lower LIKE '%meeting%' OR content_lower LIKE '%agenda%' THEN
    SELECT id INTO notebook_id FROM folders WHERE user_id = user_id_param AND name = 'Meeting Notes';
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, auto_tags, sort_order)
      VALUES ('Meeting Notes', user_id_param, '#3b82f6', '🤝', ARRAY['meeting'], 1)
      RETURNING id INTO notebook_id;
    END IF;
    RETURN notebook_id;
  END IF;
  
  IF content_lower LIKE '%function%' OR content_lower LIKE '%class%' OR source_url LIKE '%github.com%' THEN
    SELECT id INTO notebook_id FROM folders WHERE user_id = user_id_param AND name = 'Code Snippets';
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, auto_tags, sort_order)
      VALUES ('Code Snippets', user_id_param, '#10b981', '💻', ARRAY['code'], 3)
      RETURNING id INTO notebook_id;
    END IF;
    RETURN notebook_id;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Update trigger to use new function name
CREATE OR REPLACE FUNCTION auto_organize_capture()
RETURNS TRIGGER AS $$
DECLARE
  smart_tags TEXT[];
  suggested_notebook_id UUID;
BEGIN
  smart_tags := generate_smart_tags(NEW.content, NEW.source_url);
  NEW.tags := (SELECT ARRAY_AGG(DISTINCT tag) FROM UNNEST(COALESCE(NEW.tags, ARRAY[]::TEXT[]) || smart_tags) AS tag);
  
  IF NEW.folder_id IS NULL THEN
    suggested_notebook_id := auto_create_notebook_unique(NEW.user_id, NEW.content, NEW.source_url);
    IF suggested_notebook_id IS NOT NULL THEN
      NEW.folder_id := suggested_notebook_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;