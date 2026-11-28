-- HSS Parents app: run ONCE in the Supabase SQL Editor (after schema.sql).
-- Creates parent logins (phone + password) and a login function that returns
-- ONLY the students linked to that phone number, with fees and diary posts.

create extension if not exists pgcrypto with schema extensions;

create table if not exists parent_accounts (
  phone text primary key,
  pass_hash text not null,
  updated_at timestamptz not null default now()
);
create table if not exists parent_login_attempts (
  phone text primary key,
  fails int not null default 0,
  locked_until timestamptz
);
-- RLS on with NO policies: only the functions below can touch these tables.
alter table parent_accounts enable row level security;
alter table parent_login_attempts enable row level security;

create or replace function normalize_phone(p text) returns text
language sql immutable as $$
  select case
    when d like '92%' and length(d) >= 12 then d
    when d like '0%' then '92' || substr(d, 2)
    when length(d) = 10 and d like '3%' then '92' || d
    else d end
  from (select regexp_replace(coalesce(p, ''), '\D', '', 'g') as d) x
$$;

-- Called from the Admissions form when the school sets a parent password.
create or replace function set_parent_password(p_phone text, p_password text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare ph text := normalize_phone(p_phone);
begin
  if length(ph) < 11 or length(coalesce(p_password, '')) < 4 then return false; end if;
  insert into parent_accounts (phone, pass_hash) values (ph, crypt(p_password, gen_salt('bf')))
  on conflict (phone) do update set pass_hash = excluded.pass_hash, updated_at = now();
  delete from parent_login_attempts where phone = ph;
  return true;
end $$;

-- Called from the HSS Parents app.
create or replace function parent_login(p_phone text, p_password text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  ph text := normalize_phone(p_phone);
  acct parent_accounts%rowtype;
  att parent_login_attempts%rowtype;
  months text[] := array['January','February','March','April','May','June','July','August','September','October','November','December'];
  result jsonb;
begin
  select * into att from parent_login_attempts where phone = ph;
  if att.locked_until is not null and att.locked_until > now() then
    return jsonb_build_object('error', 'locked');
  end if;

  select * into acct from parent_accounts where phone = ph;
  if acct.phone is null or acct.pass_hash <> crypt(coalesce(p_password, ''), acct.pass_hash) then
    insert into parent_login_attempts (phone, fails) values (ph, 1)
      on conflict (phone) do update set fails = parent_login_attempts.fails + 1;
    update parent_login_attempts set locked_until = now() + interval '10 minutes', fails = 0
      where phone = ph and fails >= 5;
    return jsonb_build_object('error', 'invalid');
  end if;
  delete from parent_login_attempts where phone = ph;

  with st as (
    select e as s from jsonb_array_elements(coalesce((select value::jsonb from kv_store where key = 'sms-students'), '[]'::jsonb)) e
    where normalize_phone(e->>'parentPhone') = ph and coalesce(e->>'status', 'active') <> 'inactive'
  ),
  fe as (select e from jsonb_array_elements(coalesce((select value::jsonb from kv_store where key = 'sms-fees'), '[]'::jsonb)) e),
  di as (select e from jsonb_array_elements(coalesce((select value::jsonb from kv_store where key = 'sms-diary'), '[]'::jsonb)) e)
  select jsonb_build_object('students', coalesce(jsonb_agg(jsonb_build_object(
    'id', s->>'id', 'name', s->>'name', 'class', s->>'class', 'section', s->>'section',
    'rollNo', s->>'rollNo', 'photo', s->>'photo', 'fatherName', s->>'fatherName',
    'fees', (select coalesce(jsonb_agg(f.o order by f.y desc, f.m desc), '[]'::jsonb) from (
        select jsonb_build_object('month', e->>'month', 'year', (e->>'year')::int,
          'total', case when e->>'status' = 'free' then 0 else coalesce((e->>'netFee')::numeric, 0) + coalesce((e->>'papersFund')::numeric, 0) + coalesce((e->>'annualFund')::numeric, 0) + coalesce((e->>'lateFee')::numeric, 0) end,
          'paid', coalesce((e->>'paidAmount')::numeric, 0), 'status', e->>'status') as o,
          (e->>'year')::int as y, coalesce(array_position(months, e->>'month'), 0) as m
        from fe where e->>'studentId' = s->>'id' limit 200) f),
    'diary', (select coalesce(jsonb_agg(q.o order by q.c desc), '[]'::jsonb) from (
        select jsonb_build_object('id', e->>'id', 'date', e->>'date', 'remark', e->>'remark', 'text', e->>'text',
          'photoUrl', e->>'photoUrl', 'byName', e->>'byName', 'classKey', e->>'classKey', 'studentName', e->>'studentName') as o,
          coalesce(e->>'createdAt', e->>'date') as c
        from di where e->>'studentId' = s->>'id' or (coalesce(e->>'studentId', '') = '' and e->>'classKey' = s->>'class')
        order by coalesce(e->>'createdAt', e->>'date') desc limit 40) q)
  )), '[]'::jsonb)) into result from st;
  return result;
end $$;

revoke all on function set_parent_password(text, text) from public;
revoke all on function parent_login(text, text) from public;
grant execute on function set_parent_password(text, text) to anon, authenticated;
grant execute on function parent_login(text, text) to anon, authenticated;
