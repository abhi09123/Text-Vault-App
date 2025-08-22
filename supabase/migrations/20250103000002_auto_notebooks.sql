-- Auto-create smart notebooks when users capture content

-- Function to auto-create notebook if it doesn't exist
CREATE OR REPLACE FUNCTION auto_create_notebook(
  p_user_id UUID,
  p_notebook_name TEXT,
  p_icon TEXT DEFAULT '📁',
  p_color TEXT DEFAULT '#6366f1',
  p_auto_tags TEXT[] DEFAULT '{}'
) RETURNS UUID AS $$
DECLARE
  notebook_id UUID;
BEGIN
  -- Check if notebook already exists
  SELECT id INTO notebook_id
  FROM folders
  WHERE user_id = p_user_id AND name = p_notebook_name;
  
  -- Create if doesn't exist
  IF notebook_id IS NULL THEN
    INSERT INTO folders (user_id, name, icon, color, auto_tags, sort_order)
    VALUES (p_user_id, p_notebook_name, p_icon, p_color, p_auto_tags, 0)
    RETURNING id INTO notebook_id;
  END IF;
  
  RETURN notebook_id;
END;
$$ LANGUAGE plpgsql;

-- Trigger function to auto-organize captures
CREATE OR REPLACE FUNCTION auto_organize_capture()
RETURNS TRIGGER AS $$
DECLARE
  suggested_notebook_id UUID;
  content_lower TEXT;
BEGIN
  -- Only process if no folder assigned
  IF NEW.folder_id IS NOT NULL THEN
    RETURN NEW;
  END IF;
  
  content_lower := LOWER(NEW.content);
  
  -- Auto-create and assign Meeting Notes
  IF content_lower LIKE '%meeting%' OR content_lower LIKE '%agenda%' OR content_lower LIKE '%standup%' THEN
    suggested_notebook_id := auto_create_notebook(
      NEW.user_id, 
      'Meeting Notes', 
      '🤝', 
      '#3b82f6', 
      ARRAY['meeting', 'work']
    );
    NEW.folder_id := suggested_notebook_id;
    
  -- Auto-create and assign Code Snippets  
  ELSIF content_lower LIKE '%function%' OR content_lower LIKE '%class%' OR content_lower LIKE '%import%' OR
        NEW.source_url ILIKE '%github.com%' OR NEW.source_url ILIKE '%stackoverflow.com%' THEN
    suggested_notebook_id := auto_create_notebook(
      NEW.user_id, 
      'Code Snippets', 
      '💻', 
      '#10b981', 
      ARRAY['code', 'programming']
    );
    NEW.folder_id := suggested_notebook_id;
    
  -- Auto-create and assign Research Notes
  ELSIF content_lower LIKE '%research%' OR content_lower LIKE '%study%' OR content_lower LIKE '%analysis%' OR
        NEW.source_url ILIKE '%medium.com%' OR NEW.source_url ILIKE '%wikipedia.org%' THEN
    suggested_notebook_id := auto_create_notebook(
      NEW.user_id, 
      'Research Notes', 
      '🔬', 
      '#8b5cf6', 
      ARRAY['research', 'reference']
    );
    NEW.folder_id := suggested_notebook_id;
    
  -- Auto-create and assign Recipes
  ELSIF content_lower LIKE '%recipe%' OR content_lower LIKE '%ingredients%' OR content_lower LIKE '%cooking%' THEN
    suggested_notebook_id := auto_create_notebook(
      NEW.user_id, 
      'Recipes', 
      '🍳', 
      '#f59e0b', 
      ARRAY['recipe', 'cooking']
    );
    NEW.folder_id := suggested_notebook_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for auto-organization
DROP TRIGGER IF EXISTS auto_organize_captures ON captures;
CREATE TRIGGER auto_organize_captures
  BEFORE INSERT ON captures
  FOR EACH ROW
  EXECUTE FUNCTION auto_organize_capture();