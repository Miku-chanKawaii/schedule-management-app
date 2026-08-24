-- Enable pg_cron extension
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Enable pg_net extension for HTTP requests
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Schedule the cron job to call the edge function every minute
SELECT cron.schedule(
  'process-schedule-reminders',
  '* * * * *',
  $$
  SELECT
    net.http_post(
      url := 'https://yirfbbxshvjgeqtjbqxb.supabase.co/functions/v1/check-schedule-reminders',
      headers := '{"Content-Type": "application/json"}'::jsonb,
      body := '{}'::jsonb
    );
  $$
);
