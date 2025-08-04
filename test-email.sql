-- Test the email function directly
SELECT net.http_post(
  'https://gophivshczfltpnnuzto.supabase.co/functions/v1/send-email',
  '{"Content-Type": "application/json", "Authorization": "Bearer YOUR_SERVICE_ROLE_KEY"}'::jsonb,
  '{"type": "welcome", "email": "test@example.com", "data": {"name": "Test User", "dashboardUrl": "https://textvault.app/dashboard"}}'
);