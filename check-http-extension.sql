-- Check if HTTP extension is installed
SELECT * FROM pg_extension WHERE extname = 'http';

-- If not installed, install it
CREATE EXTENSION IF NOT EXISTS http WITH SCHEMA extensions;

-- Verify installation
SELECT * FROM pg_extension WHERE extname = 'http';