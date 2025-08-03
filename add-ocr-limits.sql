-- Add OCR usage tracking to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS ocr_count integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS daily_ocr_count integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_ocr_date date DEFAULT CURRENT_DATE;

-- Function to get user daily OCR count
CREATE OR REPLACE FUNCTION get_user_daily_ocr_count(user_id uuid)
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT 
    CASE 
      WHEN last_ocr_date = CURRENT_DATE THEN daily_ocr_count
      ELSE 0  -- Reset count if it's a new day
    END
  FROM profiles 
  WHERE id = user_id;
$$;

-- Function to increment daily OCR count
CREATE OR REPLACE FUNCTION increment_daily_ocr_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only track for non-pro users (free and trial)
  IF get_user_plan(NEW.user_id) != 'pro' OR (
    SELECT payment_status FROM profiles WHERE id = NEW.user_id
  ) = 'trial' THEN
    UPDATE profiles 
    SET 
      daily_ocr_count = CASE 
        WHEN last_ocr_date = CURRENT_DATE THEN daily_ocr_count + 1
        ELSE 1  -- Reset count for new day
      END,
      last_ocr_date = CURRENT_DATE,
      ocr_count = ocr_count + 1,
      updated_at = now()
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger to increment OCR count when OCR captures are created
CREATE OR REPLACE TRIGGER on_ocr_capture_created
  AFTER INSERT ON captures
  FOR EACH ROW
  WHEN (NEW.tags @> ARRAY['ocr'])
  EXECUTE FUNCTION increment_daily_ocr_count();