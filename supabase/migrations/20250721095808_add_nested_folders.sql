ALTER TABLE folders
ADD COLUMN parent_id uuid REFERENCES folders(id) ON DELETE CASCADE;

CREATE INDEX idx_folders_parent_id ON folders(parent_id);