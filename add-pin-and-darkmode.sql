-- Add pin functionality to captures
ALTER TABLE captures ADD COLUMN IF NOT EXISTS is_pinned BOOLEAN DEFAULT false;

-- Create index for better performance on pinned captures
CREATE INDEX IF NOT EXISTS idx_captures_pinned ON captures(user_id, is_pinned, created_at DESC);

-- Update RLS policy to include pinned field
-- (No changes needed as existing policies cover all fields)