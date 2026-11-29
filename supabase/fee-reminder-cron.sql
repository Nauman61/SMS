-- Daily pending-fee reminder at 9:00 AM Pakistan time (04:00 UTC).
-- BEFORE running: Supabase dashboard > Database > Extensions: turn ON
-- "pg_cron" and "pg_net". Then replace the three values marked <...> below
-- (YOUR-PROJECT-REF, YOUR-ANON-KEY, YOUR-CRON-SECRET) and click Run.

select cron.schedule(
  'hss-daily-fee-reminder',
  '0 4 * * *',
  $$
  select net.http_post(
    url := 'https://<YOUR-PROJECT-REF>.supabase.co/functions/v1/send-notifications',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer <YOUR-ANON-KEY>',
      'x-cron-secret', '<YOUR-CRON-SECRET>'
    ),
    body := '{"type":"fee"}'::jsonb
  );
  $$
);
