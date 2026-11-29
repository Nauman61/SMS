-- Lets a parent change their own HSS Parents password (old password required).
-- Run ONCE in the Supabase SQL Editor (after parent-app.sql).
create or replace function change_parent_password(p_phone text, p_old text, p_new text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare
  ph text := normalize_phone(p_phone);
  r jsonb;
begin
  r := parent_login(p_phone, p_old);               -- checks old password + wrong-attempt lockout
  if r ? 'error' then return r->>'error'; end if;  -- 'invalid' or 'locked'
  if length(coalesce(p_new, '')) < 6 then return 'short'; end if;
  if p_new = p_old then return 'same'; end if;
  update parent_accounts set pass_hash = crypt(p_new, gen_salt('bf')), updated_at = now() where phone = ph;
  return 'ok';
end $$;

revoke all on function change_parent_password(text, text, text) from public;
grant execute on function change_parent_password(text, text, text) to anon, authenticated;
