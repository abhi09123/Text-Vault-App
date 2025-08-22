-- Enhanced auto-notebook creation for different sources
CREATE OR REPLACE FUNCTION create_smart_notebook(user_id_param UUID, content_text TEXT, source_url TEXT DEFAULT NULL)
RETURNS UUID AS $$
DECLARE
  notebook_id UUID;
  content_lower TEXT := LOWER(COALESCE(content_text, ''));
  url_lower TEXT := LOWER(COALESCE(source_url, ''));
BEGIN
  -- Email sources
  IF url_lower LIKE '%outlook.%' OR url_lower LIKE '%office.com%' OR url_lower LIKE '%gmail.com%' OR url_lower LIKE '%mail.%' THEN
    SELECT id INTO notebook_id FROM folders WHERE user_id = user_id_param AND name = 'Email Notes';
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, sort_order, description)
      VALUES ('Email Notes', user_id_param, '#0078d4', '📧', 2, 'Auto-created for emails')
      RETURNING id INTO notebook_id;
    END IF;
    RETURN notebook_id;
  END IF;
  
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
  
  -- Code sources
  IF url_lower LIKE '%github.com%' OR url_lower LIKE '%stackoverflow.com%' THEN
    SELECT id INTO notebook_id FROM folders WHERE user_id = user_id_param AND name = 'Code Snippets';
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, sort_order, description)
      VALUES ('Code Snippets', user_id_param, '#10b981', '💻', 3, 'Auto-created for code')
      RETURNING id INTO notebook_id;
    END IF;
    RETURN notebook_id;
  END IF;
  
  -- Social media
  IF url_lower LIKE '%twitter.com%' OR url_lower LIKE '%x.com%' OR url_lower LIKE '%linkedin.com%' THEN
    SELECT id INTO notebook_id FROM folders WHERE user_id = user_id_param AND name = 'Social Media';
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, sort_order, description)
      VALUES ('Social Media', user_id_param, '#1da1f2', '📱', 4, 'Auto-created for social posts')
      RETURNING id INTO notebook_id;
    END IF;
    RETURN notebook_id;
  END IF;
  
  -- AI assistants
  IF url_lower LIKE '%chatgpt.com%' OR url_lower LIKE '%claude.ai%' OR url_lower LIKE '%openai.com%' THEN
    SELECT id INTO notebook_id FROM folders WHERE user_id = user_id_param AND name = 'AI Conversations';
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, sort_order, description)
      VALUES ('AI Conversations', user_id_param, '#ff6b35', '🤖', 5, 'Auto-created for AI chats')
      RETURNING id INTO notebook_id;
    END IF;
    RETURN notebook_id;
  END IF;
  
  -- Articles/Reading
  IF url_lower LIKE '%medium.com%' OR url_lower LIKE '%wikipedia.org%' OR url_lower LIKE '%news.%' THEN
    SELECT id INTO notebook_id FROM folders WHERE user_id = user_id_param AND name = 'Articles';
    IF notebook_id IS NULL THEN
      INSERT INTO folders (name, user_id, color, icon, sort_order, description)
      VALUES ('Articles', user_id_param, '#8b5cf6', '📰', 6, 'Auto-created for articles')
      RETURNING id INTO notebook_id;
    END IF;
    RETURN notebook_id;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Update tags function to match
CREATE OR REPLACE FUNCTION generate_smart_tags(content_text TEXT, source_url TEXT DEFAULT NULL)
RETURNS TEXT[] AS $$
DECLARE
  tags TEXT[] := ARRAY[]::TEXT[];
  content_lower TEXT := LOWER(COALESCE(content_text, ''));
  url_lower TEXT := LOWER(COALESCE(source_url, ''));
BEGIN
  -- Email tags
  IF url_lower LIKE '%outlook.%' OR url_lower LIKE '%office.com%' THEN
    tags := array_cat(tags, ARRAY['email', 'outlook']);
  ELSIF url_lower LIKE '%gmail.com%' THEN
    tags := array_cat(tags, ARRAY['email', 'gmail']);
  ELSIF url_lower LIKE '%mail.%' THEN
    tags := array_cat(tags, ARRAY['email']);
  END IF;
  
  -- Meeting tags
  IF content_lower LIKE '%meeting%' OR content_lower LIKE '%agenda%' THEN
    tags := array_cat(tags, ARRAY['meeting', 'work']);
  END IF;
  
  -- Code tags (specific)
  IF url_lower LIKE '%github.com%' THEN
    tags := array_cat(tags, ARRAY['github', 'code']);
  ELSIF url_lower LIKE '%stackoverflow.com%' THEN
    tags := array_cat(tags, ARRAY['stackoverflow', 'programming']);
  END IF;
  
  -- Social tags
  IF url_lower LIKE '%twitter.com%' OR url_lower LIKE '%x.com%' THEN
    tags := array_cat(tags, ARRAY['twitter', 'social']);
  ELSIF url_lower LIKE '%linkedin.com%' THEN
    tags := array_cat(tags, ARRAY['linkedin', 'professional']);
  END IF;
  
  -- AI tags
  IF url_lower LIKE '%chatgpt.com%' THEN
    tags := array_cat(tags, ARRAY['chatgpt', 'ai']);
  ELSIF url_lower LIKE '%claude.ai%' THEN
    tags := array_cat(tags, ARRAY['claude', 'ai']);
  END IF;
  
  -- Article tags
  IF url_lower LIKE '%medium.com%' THEN
    tags := array_cat(tags, ARRAY['medium', 'article']);
  ELSIF url_lower LIKE '%wikipedia.org%' THEN
    tags := array_cat(tags, ARRAY['wikipedia', 'reference']);
  END IF;
  
  -- Remove duplicates
  IF array_length(tags, 1) > 0 THEN
    SELECT ARRAY_AGG(DISTINCT tag) INTO tags FROM UNNEST(tags) AS tag;
  END IF;
  
  RETURN COALESCE(tags, ARRAY[]::TEXT[]);
END;
$$ LANGUAGE plpgsql;