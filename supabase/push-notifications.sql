-- HSS Parents push notifications: run ONCE in the Supabase SQL Editor
-- (after parent-app.sql). Stores each parent phone's notification address.

create table if not exists push_subscriptions (
  endpoint text primary key,
  phone text not null,
  subscription jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists push_subscriptions_phone_idx on push_subscriptions (phone);
alter table push_subscriptions enable row level security; -- no policies: functions only

-- Saves this phone's device for notifications. Requires the correct parent
-- login (and shares its wrong-password lockout).
create or replace function save_push_subscription(p_phone text, p_password text, p_sub jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare r jsonb;
begin
  r := parent_login(p_phone, p_password);
  if r ? 'error' or p_sub->>'endpoint' is null then return false; end if;
  insert into push_subscriptions (endpoint, phone, subscription)
  values (p_sub->>'endpoint', normalize_phone(p_phone), p_sub)
  on conflict (endpoint) do update set phone = excluded.phone, subscription = excluded.subscription;
  return true;
end $$;

create or replace function delete_push_subscription(p_phone text, p_password text, p_endpoint text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare r jsonb;
begin
  r := parent_login(p_phone, p_password);
  if r ? 'error' then return false; end if;
  delete from push_subscriptions where endpoint = p_endpoint and phone = normalize_phone(p_phone);
  return true;
end $$;

revoke all on function save_push_subscription(text, text, jsonb) from public;
revoke all on function delete_push_subscription(text, text, text) from public;
grant execute on function save_push_subscription(text, text, jsonb) to anon, authenticated;
grant execute on function delete_push_subscription(text, text, text) to anon, authenticated;
