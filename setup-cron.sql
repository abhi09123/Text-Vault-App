-- Set up cron job to check trial expiries daily
-- Run this in your Supabase SQL Editor

-- Enable the pg_cron extension
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule the trial expiry check to run daily at 9 AM UTC
SELECT cron.schedule(
  'check-trial-expiry',
  '0 9 * * *',
  $$
  SELECT net.http_post(
    'https://gophivshczfltpnnuzto.supabase.co/functions/v1/check-trial-expiry',
    '{"scheduled": true}',
    'application/json'
  );
  $$
);

-- View scheduled jobs
SELECT * FROM cron.job;