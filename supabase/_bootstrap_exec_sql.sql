-- ─────────────────────────────────────────────────────────────────────────
-- ONE-TIME BOOTSTRAP — paste this whole block into the Supabase dashboard
-- SQL editor (Project → SQL Editor → New query → Run), then tell Claude.
--
-- Why: API keys talk to PostgREST, which cannot run DDL (CREATE TABLE, etc.).
-- This installs a single privileged helper that lets the SECRET key run the
-- schema over HTTP. It is a temporary bootstrap — Claude DROPs it immediately
-- after pushing the schema, so it does not linger as an attack surface.
--
-- Safety while it exists: EXECUTE is granted ONLY to the roles the secret key
-- authenticates as (service_role / postgres). EXECUTE is revoked from PUBLIC,
-- anon, and authenticated, so the browser/publishable key can never call it.
-- ─────────────────────────────────────────────────────────────────────────

-- search_path pins public first (the schema targets unqualified names like
-- `emails`) then auth (for auth.users references). It's a temporary,
-- secret-only helper, so a permissive search_path here is acceptable.
create or replace function public.exec_sql(sql text)
  returns void
  language plpgsql
  security definer
  set search_path = public, auth
as $$
begin
  execute sql;
end;
$$;

-- Lock it down: no one gets EXECUTE by default beyond the privileged roles.
revoke all on function public.exec_sql(text) from public;
revoke all on function public.exec_sql(text) from anon;
revoke all on function public.exec_sql(text) from authenticated;
grant execute on function public.exec_sql(text) to service_role;
