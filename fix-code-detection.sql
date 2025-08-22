-- Fix overly broad code detection
CREATE OR REPLACE FUNCTION generate_smart_tags(content_text TEXT, source_url TEXT DEFAULT NULL)
RETURNS TEXT[] AS $$
DECLARE
  tags TEXT[] := ARRAY[]::TEXT[];
  content_lower TEXT := LOWER(COALESCE(content_text, ''));
  url_lower TEXT := LOWER(COALESCE(source_url, ''));
BEGIN
  -- Content-based tags (more specific)
  IF content_lower LIKE '%meeting%' OR content_lower LIKE '%agenda%' OR content_lower LIKE '%action item%' THEN
    tags := array_cat(tags, ARRAY['meeting', 'work']);
  END IF;
  
  -- More specific code detection
  IF (content_lower LIKE '%function(%' OR content_lower LIKE '%class %' OR 
      content_lower LIKE '%import %' OR content_lower LIKE '%def %' OR
      content_lower LIKE '%console.log%' OR content_lower LIKE '%return %' OR
      content_lower LIKE '%var %' OR content_lower LIKE '%const %' OR
      content_lower LIKE '%let %' OR content_lower LIKE '%if (%' OR
      content_lower LIKE '%for (%' OR content_lower LIKE '%while (%') AND
     (url_lower LIKE '%github.com%' OR url_lower LIKE '%stackoverflow.com%' OR 
      url_lower LIKE '%codepen.%' OR url_lower LIKE '%jsfiddle.%') THEN
    tags := array_cat(tags, ARRAY['code', 'programming']);
  END IF;
  
  IF content_lower LIKE '%recipe%' OR content_lower LIKE '%ingredients%' OR content_lower LIKE '%cooking%' THEN
    tags := array_cat(tags, ARRAY['recipe', 'cooking']);
  END IF;
  
  IF content_lower LIKE '%research%' OR content_lower LIKE '%study%' OR content_lower LIKE '%analysis%' THEN
    tags := array_cat(tags, ARRAY['research', 'study']);
  END IF;
  
  -- URL-based tags only
  IF url_lower LIKE '%github.com%' THEN
    tags := array_cat(tags, ARRAY['github']);
  END IF;
  
  IF url_lower LIKE '%stackoverflow.com%' THEN
    tags := array_cat(tags, ARRAY['stackoverflow']);
  END IF;
  
  IF url_lower LIKE '%chatgpt.com%' OR url_lower LIKE '%openai.com%' THEN
    tags := array_cat(tags, ARRAY['chatgpt', 'ai']);
  END IF;
  
  IF url_lower LIKE '%medium.com%' THEN
    tags := array_cat(tags, ARRAY['medium', 'article']);
  END IF;
  
  IF url_lower LIKE '%outlook.%' OR url_lower LIKE '%office.com%' THEN
    tags := array_cat(tags, ARRAY['email', 'outlook']);
  END IF;
  
  -- Remove duplicates
  IF array_length(tags, 1) > 0 THEN
    SELECT ARRAY_AGG(DISTINCT tag) INTO tags FROM UNNEST(tags) AS tag;
  END IF;
  
  RETURN COALESCE(tags, ARRAY[]::TEXT[]);
END;
$$ LANGUAGE plpgsql;

-- Also update notebook creation to be more specific
CREATE OR REPLACE FUNCTION create_smart_notebook(user_id_param UUID, content_text TEXT, source_url TEXT DEFAULT NULL)
RETURNS UUID AS $$
DECLARE
  notebook_id UUID;
  content_lower TEXT := LOWER(COALESCE(content_text, ''));
  url_lower TEXT := LOWER(COALESCE(source_url, ''));
BEGIN
  -- Meeting content
  IF content_lower LIKE '%meeting%' OR content_lower LIKE '%agenda%' OR content_lower LIKE '%action item%' THEN
    SELECT id INTO notebook_id FROM folders WHERE user_id = user_id_param AND name = 'Meeting Notes';
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, sort_order, description)
      VALUES ('Meeting Notes', user_id_param, '#3b82f6', '🤝', 1, 'Auto-created for meetings')
      RETURNING id INTO notebook_id;
    END IF;
    RETURN notebook_id;
  END IF;
  
  -- Code content (more specific)
  IF (content_lower LIKE '%function(%' OR content_lower LIKE '%class %' OR 
      content_lower LIKE '%import %' OR content_lower LIKE '%console.log%') AND
     (url_lower LIKE '%github.com%' OR url_lower LIKE '%stackoverflow.com%') THEN
    SELECT id INTO notebook_id FROM folders WHERE user_id = user_id_param AND name = 'Code Snippets';
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, sort_order, description)
      VALUES ('Code Snippets', user_id_param, '#10b981', '💻', 3, 'Auto-created for code')
      RETURNING id INTO notebook_id;
    END IF;
    RETURN notebook_id;
  END IF;
  
  -- Email content
  IF url_lower LIKE '%outlook.%' OR url_lower LIKE '%office.com%' THEN
    SELECT id INTO notebook_id FROM folders WHERE user_id = user_id_param AND name = 'Email Notes';
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, sort_order, description)
      VALUES ('Email Notes', user_id_param, '#0078d4', '📧', 2, 'Auto-created for emails')
      RETURNING id INTO notebook_id;
    END IF;
    RETURN notebook_id;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;