-- List all versions of the function to see exact signatures
SELECT 
    p.proname as function_name,
    pg_get_function_identity_arguments(p.oid) as arguments,
    p.oid
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE p.proname = 'auto_create_notebook'
AND n.nspname = 'public';

-- Drop each specific version
DROP FUNCTION IF EXISTS auto_create_notebook(uuid, text, text) CASCADE;
DROP FUNCTION IF EXISTS auto_create_notebook(uuid, text) CASCADE;

-- Create new function with different name
CREATE FUNCTION create_smart_notebook(user_id_param UUID, content_text TEXT, source_url TEXT DEFAULT NULL)
RETURNS UUID AS $$
DECLARE
  notebook_id UUID;
  content_lower TEXT := LOWER(content_text);
BEGIN
  IF content_lower LIKE '%meeting%' THEN
    SELECT id INTO notebook_id FROM folders WHERE user_id = user_id_param AND name = 'Meeting Notes';
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, sort_order)
      VALUES ('Meeting Notes', user_id_param, '#3b82f6', '🤝', 1)
      RETURNING id INTO notebook_id;
    END IF;
    RETURN notebook_id;
  END IF;
  
  IF content_lower LIKE '%function%' OR source_url LIKE '%github.com%' THEN
    SELECT id INTO notebook_id FROM folders WHERE user_id = user_id_param AND name = 'Code Snippets';
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, sort_order)
      VALUES ('Code Snippets', user_id_param, '#10b981', '💻', 3)
      RETURNING id INTO notebook_id;
    END IF;
    RETURN notebook_id;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Update trigger
CREATE OR REPLACE FUNCTION auto_organize_capture()
RETURNS TRIGGER AS $$
DECLARE
  suggested_notebook_id UUID;
BEGIN
  IF NEW.folder_id IS NULL THEN
    suggested_notebook_id := create_smart_notebook(NEW.user_id, NEW.content, NEW.source_url);
    IF suggested_notebook_id IS NOT NULL THEN
      NEW.folder_id := suggested_notebook_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;