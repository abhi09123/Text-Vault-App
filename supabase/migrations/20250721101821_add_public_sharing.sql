ALTER TABLE captures
ADD COLUMN is_public boolean DEFAULT false,
ADD COLUMN public_id uuid DEFAULT gen_random_uuid() NOT NULL;

ALTER TABLE folders
ADD COLUMN is_public boolean DEFAULT false;

CREATE INDEX idx_captures_public_id ON captures(public_id);