-- Add missing daily_pdf_count column to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS daily_pdf_count INTEGER DEFAULT 0;

-- Verify the column was added
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'profiles' AND column_name = 'daily_pdf_count';