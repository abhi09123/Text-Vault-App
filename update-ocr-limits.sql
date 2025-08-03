-- Add monthly OCR tracking to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS monthly_ocr_count integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_ocr_month text DEFAULT to_char(CURRENT_DATE, 'YYYY-MM');

-- Update function to get user monthly OCR count
CREATE OR REPLACE FUNCTION get_user_monthly_ocr_count(user_id uuid)
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT 
    CASE 
      WHEN last_ocr_month = to_char(CURRENT_DATE, 'YYYY-MM') THEN monthly_ocr_count
      ELSE 0  -- Reset count if it's a new month
    END
  FROM profiles 
  WHERE id = user_id;
$$;

-- Update function to increment OCR counts
CREATE OR REPLACE FUNCTION increment_daily_ocr_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Track for all users (different limits apply)
  UPDATE profiles 
  SET 
    daily_ocr_count = CASE 
      WHEN last_ocr_date = CURRENT_DATE THEN daily_ocr_count + 1
      ELSE 1  -- Reset count for new day
    END,
    monthly_ocr_count = CASE 
      WHEN last_ocr_month = to_char(CURRENT_DATE, 'YYYY-MM') THEN monthly_ocr_count + 1
      ELSE 1  -- Reset count for new month
    END,
    last_ocr_date = CURRENT_DATE,
    last_ocr_month = to_char(CURRENT_DATE, 'YYYY-MM'),
    ocr_count = ocr_count + 1,
    updated_at = now()
  WHERE id = NEW.user_id;
  RETURN NEW;
END;
$$;