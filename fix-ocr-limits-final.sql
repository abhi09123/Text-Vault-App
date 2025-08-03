-- Update function to increment OCR counts correctly
CREATE OR REPLACE FUNCTION increment_daily_ocr_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Get user plan
  DECLARE
    user_plan text;
    user_payment_status text;
  BEGIN
    SELECT plan, payment_status INTO user_plan, user_payment_status 
    FROM profiles WHERE id = NEW.user_id;
    
    -- For Pro users (not trial): Track monthly count
    IF user_plan = 'pro' AND user_payment_status != 'trial' THEN
      UPDATE profiles 
      SET 
        monthly_ocr_count = CASE 
          WHEN last_ocr_month = to_char(CURRENT_DATE, 'YYYY-MM') THEN monthly_ocr_count + 1
          ELSE 1  -- Reset count for new month
        END,
        last_ocr_month = to_char(CURRENT_DATE, 'YYYY-MM'),
        ocr_count = ocr_count + 1,
        updated_at = now()
      WHERE id = NEW.user_id;
    ELSE
      -- For Free and Trial users: Only track total count
      UPDATE profiles 
      SET 
        ocr_count = ocr_count + 1,
        updated_at = now()
      WHERE id = NEW.user_id;
    END IF;
  END;
  
  RETURN NEW;
END;
$$;