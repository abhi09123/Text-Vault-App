-- Add PDF download tracking columns to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS daily_pdf_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_pdf_date DATE DEFAULT CURRENT_DATE;

-- Update existing profiles to have default values
UPDATE profiles 
SET daily_pdf_count = 0, 
    last_pdf_date = CURRENT_DATE 
WHERE daily_pdf_count IS NULL OR last_pdf_date IS NULL;

-- Add comment for documentation
COMMENT ON COLUMN profiles.daily_pdf_count IS 'Number of PDFs downloaded today';
COMMENT ON COLUMN profiles.last_pdf_date IS 'Date of last PDF download for daily limit tracking';