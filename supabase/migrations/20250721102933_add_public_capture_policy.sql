CREATE POLICY "Public captures are viewable by everyone"
  ON captures FOR SELECT
  USING ( is_public = true );