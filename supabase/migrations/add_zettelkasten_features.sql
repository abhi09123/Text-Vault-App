-- Add connections table for linking notes (Zettelkasten method)
CREATE TABLE IF NOT EXISTS note_connections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  source_capture_id UUID REFERENCES captures(id) ON DELETE CASCADE NOT NULL,
  target_capture_id UUID REFERENCES captures(id) ON DELETE CASCADE NOT NULL,
  connection_type TEXT DEFAULT 'related' CHECK (connection_type IN ('related', 'builds_on', 'contradicts', 'supports')),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(source_capture_id, target_capture_id)
);

-- Add unique_id field to captures for Zettelkasten numbering
ALTER TABLE captures ADD COLUMN IF NOT EXISTS zettel_id TEXT UNIQUE;

-- Create index for connections
CREATE INDEX IF NOT EXISTS idx_note_connections_source ON note_connections(source_capture_id);
CREATE INDEX IF NOT EXISTS idx_note_connections_target ON note_connections(target_capture_id);

-- RLS policies for connections
ALTER TABLE note_connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own connections" ON note_connections
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM captures WHERE id = source_capture_id AND user_id = auth.uid())
  );

CREATE POLICY "Users can create own connections" ON note_connections
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM captures WHERE id = source_capture_id AND user_id = auth.uid()) AND
    EXISTS (SELECT 1 FROM captures WHERE id = target_capture_id AND user_id = auth.uid())
  );

CREATE POLICY "Users can delete own connections" ON note_connections
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM captures WHERE id = source_capture_id AND user_id = auth.uid())
  );