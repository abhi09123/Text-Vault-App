-- Auto-create sub-notebooks for better organization

-- Enhanced function to create nested notebook structure
CREATE OR REPLACE FUNCTION auto_create_nested_notebook(
  p_user_id UUID,
  p_parent_name TEXT,
  p_child_name TEXT,
  p_parent_icon TEXT DEFAULT '📁',
  p_child_icon TEXT DEFAULT '📁',
  p_parent_color TEXT DEFAULT '#6366f1',
  p_child_color TEXT DEFAULT '#6366f1',
  p_auto_tags TEXT[] DEFAULT '{}'
) RETURNS UUID AS $$
DECLARE
  parent_id UUID;
  child_id UUID;
BEGIN
  -- Get or create parent notebook
  SELECT id INTO parent_id
  FROM folders
  WHERE user_id = p_user_id AND name = p_parent_name AND parent_id IS NULL;
  
  IF parent_id IS NULL THEN
    INSERT INTO folders (user_id, name, icon, color, sort_order)
    VALUES (p_user_id, p_parent_name, p_parent_icon, p_parent_color, 0)
    RETURNING id INTO parent_id;
  END IF;
  
  -- Get or create child notebook
  SELECT id INTO child_id
  FROM folders
  WHERE user_id = p_user_id AND name = p_child_name AND parent_id = parent_id;
  
  IF child_id IS NULL THEN
    INSERT INTO folders (user_id, name, parent_id, icon, color, auto_tags, sort_order)
    VALUES (p_user_id, p_child_name, parent_id, p_child_icon, p_child_color, p_auto_tags, 0)
    RETURNING id INTO child_id;
  END IF;
  
  RETURN child_id;
END;
$$ LANGUAGE plpgsql;

-- Enhanced trigger function with sub-notebook creation
CREATE OR REPLACE FUNCTION auto_organize_capture()
RETURNS TRIGGER AS $$
DECLARE
  suggested_notebook_id UUID;
  content_lower TEXT;
  source_domain TEXT;
BEGIN
  -- Only process if no folder assigned
  IF NEW.folder_id IS NOT NULL THEN
    RETURN NEW;
  END IF;
  
  content_lower := LOWER(NEW.content);
  
  -- Extract domain from source URL
  IF NEW.source_url IS NOT NULL THEN
    source_domain := LOWER(split_part(split_part(NEW.source_url, '://', 2), '/', 1));
    source_domain := regexp_replace(source_domain, '^www\.', '');
  END IF;
  
  -- MEETING CONTENT with sub-categories
  IF content_lower LIKE '%standup%' OR content_lower LIKE '%daily%' THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'Work', 'Daily Standups', '💼', '📅', '#6366f1', '#3b82f6', ARRAY['standup', 'daily', 'meeting']
    );
  ELSIF content_lower LIKE '%sprint%' OR content_lower LIKE '%retrospective%' THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'Work', 'Sprint Meetings', '💼', '🏃', '#6366f1', '#3b82f6', ARRAY['sprint', 'agile', 'meeting']
    );
  ELSIF content_lower LIKE '%meeting%' OR content_lower LIKE '%agenda%' THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'Work', 'General Meetings', '💼', '🤝', '#6366f1', '#3b82f6', ARRAY['meeting', 'work']
    );
    
  -- CODE CONTENT with technology-specific sub-notebooks
  ELSIF content_lower LIKE '%react%' OR content_lower LIKE '%jsx%' OR content_lower LIKE '%usestate%' THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'Code Snippets', 'React', '💻', '⚛️', '#10b981', '#61dafb', ARRAY['react', 'javascript', 'frontend']
    );
  ELSIF content_lower LIKE '%python%' OR content_lower LIKE '%def %' OR content_lower LIKE '%import pandas%' THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'Code Snippets', 'Python', '💻', '🐍', '#10b981', '#3776ab', ARRAY['python', 'programming']
    );
  ELSIF content_lower LIKE '%sql%' OR content_lower LIKE '%select %' OR content_lower LIKE '%database%' THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'Code Snippets', 'SQL & Database', '💻', '🗄️', '#10b981', '#336791', ARRAY['sql', 'database']
    );
  ELSIF source_domain = 'github.com' OR content_lower LIKE '%function%' OR content_lower LIKE '%class%' THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'Code Snippets', 'General Code', '💻', '⚙️', '#10b981', '#10b981', ARRAY['code', 'programming']
    );
    
  -- RESEARCH CONTENT with source-specific sub-notebooks
  ELSIF source_domain = 'medium.com' THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'Research', 'Medium Articles', '🔬', '📰', '#8b5cf6', '#00ab6c', ARRAY['medium', 'article', 'research']
    );
  ELSIF source_domain = 'wikipedia.org' THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'Research', 'Wikipedia', '🔬', '📚', '#8b5cf6', '#000000', ARRAY['wikipedia', 'reference', 'knowledge']
    );
  ELSIF content_lower LIKE '%research%' OR content_lower LIKE '%study%' THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'Research', 'General Research', '🔬', '📖', '#8b5cf6', '#8b5cf6', ARRAY['research', 'study']
    );
    
  -- SOCIAL CONTENT with platform-specific sub-notebooks
  ELSIF source_domain IN ('twitter.com', 'x.com') THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'Social Media', 'Twitter/X', '📱', '🐦', '#3b82f6', '#1da1f2', ARRAY['twitter', 'social', 'x']
    );
  ELSIF source_domain = 'linkedin.com' THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'Social Media', 'LinkedIn', '📱', '💼', '#3b82f6', '#0077b5', ARRAY['linkedin', 'professional', 'social']
    );
    
  -- AI CONTENT with platform-specific sub-notebooks
  ELSIF source_domain = 'chatgpt.com' OR source_domain = 'chat.openai.com' THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'AI Conversations', 'ChatGPT', '🤖', '💬', '#ff6b6b', '#10a37f', ARRAY['chatgpt', 'ai', 'conversation']
    );
  ELSIF source_domain = 'claude.ai' THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'AI Conversations', 'Claude', '🤖', '🧠', '#ff6b6b', '#cc785c', ARRAY['claude', 'ai', 'conversation']
    );
    
  -- RECIPES with cuisine-specific sub-notebooks
  ELSIF content_lower LIKE '%recipe%' AND (content_lower LIKE '%italian%' OR content_lower LIKE '%pasta%' OR content_lower LIKE '%pizza%') THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'Recipes', 'Italian Cuisine', '🍳', '🍝', '#f59e0b', '#009246', ARRAY['recipe', 'italian', 'cooking']
    );
  ELSIF content_lower LIKE '%recipe%' AND (content_lower LIKE '%asian%' OR content_lower LIKE '%chinese%' OR content_lower LIKE '%sushi%') THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'Recipes', 'Asian Cuisine', '🍳', '🍜', '#f59e0b', '#de2910', ARRAY['recipe', 'asian', 'cooking']
    );
  ELSIF content_lower LIKE '%recipe%' OR content_lower LIKE '%ingredients%' THEN
    suggested_notebook_id := auto_create_nested_notebook(
      NEW.user_id, 'Recipes', 'General Recipes', '🍳', '👨‍🍳', '#f59e0b', '#f59e0b', ARRAY['recipe', 'cooking']
    );
  END IF;
  
  -- Assign the suggested notebook
  IF suggested_notebook_id IS NOT NULL THEN
    NEW.folder_id := suggested_notebook_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Update the trigger
DROP TRIGGER IF EXISTS auto_organize_captures ON captures;
CREATE TRIGGER auto_organize_captures
  BEFORE INSERT ON captures
  FOR EACH ROW
  EXECUTE FUNCTION auto_organize_capture();