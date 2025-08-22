-- Add News and Articles auto-notebook functionality

-- Update the auto-organization function to include News and Articles
CREATE OR REPLACE FUNCTION auto_organize_capture()
RETURNS TRIGGER AS $$
DECLARE
    target_folder_id UUID;
    folder_name TEXT;
    folder_icon TEXT;
    folder_color TEXT;
    auto_tags_array TEXT[];
BEGIN
    -- Skip if capture already has a folder
    IF NEW.folder_id IS NOT NULL THEN
        RETURN NEW;
    END IF;

    -- Determine folder based on content and source URL
    IF NEW.content ILIKE '%meeting%' OR NEW.content ILIKE '%agenda%' OR NEW.content ILIKE '%action item%' THEN
        folder_name := 'Meeting Notes';
        folder_icon := '🤝';
        folder_color := '#3b82f6';
        auto_tags_array := ARRAY['meeting', 'work'];
    ELSIF NEW.content ILIKE '%function%' OR NEW.content ILIKE '%class%' OR NEW.content ILIKE '%import%' OR 
          NEW.source_url ILIKE '%github.com%' OR NEW.source_url ILIKE '%stackoverflow.com%' THEN
        folder_name := 'Code Snippets';
        folder_icon := '💻';
        folder_color := '#10b981';
        auto_tags_array := ARRAY['code', 'programming'];
    ELSIF NEW.content ILIKE '%recipe%' OR NEW.content ILIKE '%ingredients%' OR NEW.content ILIKE '%cooking%' THEN
        folder_name := 'Recipes';
        folder_icon := '🍳';
        folder_color := '#f59e0b';
        auto_tags_array := ARRAY['recipe', 'cooking'];
    ELSIF NEW.content ILIKE '%research%' OR NEW.content ILIKE '%study%' OR NEW.content ILIKE '%analysis%' OR
          NEW.source_url ILIKE '%wikipedia.org%' THEN
        folder_name := 'Research Notes';
        folder_icon := '🔬';
        folder_color := '#8b5cf6';
        auto_tags_array := ARRAY['research', 'reference'];
    ELSIF NEW.source_url ILIKE '%news%' OR NEW.source_url ILIKE '%article%' OR 
          NEW.source_url ILIKE '%bbc.com%' OR NEW.source_url ILIKE '%cnn.com%' OR 
          NEW.source_url ILIKE '%reuters.com%' OR NEW.source_url ILIKE '%medium.com%' OR
          NEW.source_url ILIKE '%techcrunch.com%' OR NEW.source_url ILIKE '%theverge.com%' OR
          NEW.content ILIKE '%breaking%' OR NEW.content ILIKE '%report%' OR NEW.content ILIKE '%article%' THEN
        folder_name := 'News and Articles';
        folder_icon := '📰';
        folder_color := '#ef4444';
        auto_tags_array := ARRAY['news', 'article'];
    ELSIF NEW.source_url ILIKE '%email%' OR NEW.content ILIKE '%dear %' OR NEW.content ILIKE '%regards%' THEN
        folder_name := 'Email Notes';
        folder_icon := '📧';
        folder_color := '#06b6d4';
        auto_tags_array := ARRAY['email', 'communication'];
    ELSE
        -- No auto-organization needed
        RETURN NEW;
    END IF;

    -- Check if folder exists for this user
    SELECT id INTO target_folder_id
    FROM folders
    WHERE user_id = NEW.user_id AND name = folder_name
    LIMIT 1;

    -- Create folder if it doesn't exist
    IF target_folder_id IS NULL THEN
        INSERT INTO folders (name, user_id, color, icon, auto_tags, is_smart, sort_order)
        VALUES (folder_name, NEW.user_id, folder_color, folder_icon, auto_tags_array, true, 
                CASE folder_name
                    WHEN 'Meeting Notes' THEN 1
                    WHEN 'Code Snippets' THEN 2
                    WHEN 'News and Articles' THEN 3
                    WHEN 'Email Notes' THEN 4
                    WHEN 'Research Notes' THEN 5
                    WHEN 'Recipes' THEN 6
                    ELSE 10
                END)
        RETURNING id INTO target_folder_id;
    END IF;

    -- Assign capture to the folder
    NEW.folder_id := target_folder_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recreate the trigger
DROP TRIGGER IF EXISTS auto_organize_capture_trigger ON captures;
CREATE TRIGGER auto_organize_capture_trigger
    BEFORE INSERT ON captures
    FOR EACH ROW
    EXECUTE FUNCTION auto_organize_capture();