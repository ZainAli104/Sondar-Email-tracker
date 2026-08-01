-- Sondar — Supabase schema
--
-- Mirrors the exported shapes in lib/data.ts (TrackedEmail, Recipient,
-- TimelineEvent, EventType, Confidence) so page components don't change when
-- we swap fixture reads for queries.
--
-- Apply with: supabase db push, or paste into the Supabase SQL editor.
--
-- Two access paths (Supabase's new API key system, see
-- https://github.com/orgs/supabase/discussions/29260):
--   * Dashboard (browser, publishable key) -> RLS restricts rows to auth.uid()
--   * Tracking server (secret key)         -> bypasses RLS to write events
--
-- Enums reuse the exact string vocabulary from lib/data.ts.

create extension if not exists "pgcrypto";

-- ————— Enums —————

do $$ begin
  create type email_status as enum ('sent','delivered','opened','possible','clicked','none');
exception when duplicate_object then null; end $$;

do $$ begin
  create type confidence as enum ('high','possible','none');
exception when duplicate_object then null; end $$;

do $$ begin
  create type event_type as enum ('sent','delivered','opened','clicked');
exception when duplicate_object then null; end $$;

-- ————— Tables —————

create table if not exists emails (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  subject     text not null,
  status      email_status not null default 'sent',
  conf        confidence   not null default 'none',
  opens       integer      not null default 0,
  clicks      integer      not null default 0,
  sent_at     timestamptz  not null default now(),
  created_at  timestamptz  not null default now(),
  -- IP of the sender at tracked-copy generation time. Pixel hits from this IP
  -- are self-opens (the sender's own browser rendering the pasted HTML in
  -- Gmail compose, or previewing it) and are filtered, never recorded.
  sender_ip   text
);

-- Idempotent upgrade for databases created before sender_ip existed.
alter table emails add column if not exists sender_ip text;

create table if not exists recipients (
  id           uuid primary key default gen_random_uuid(),
  email_id     uuid not null references emails (id) on delete cascade,
  name         text not null,
  address      text not null,
  status       email_status not null default 'sent',
  conf         confidence   not null default 'none',
  opens        integer      not null default 0,
  -- opaque token embedded in the tracking-pixel URL (/o/<pixel_token>.gif)
  pixel_token  text not null unique,
  first_open_at timestamptz,
  last_open_at  timestamptz
);

create table if not exists links (
  id           uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references recipients (id) on delete cascade,
  -- opaque token embedded in the rewritten link (/c/<click_token>)
  click_token  text not null unique,
  target_url   text not null,
  clicks       integer not null default 0
);

-- Append-only. Drives the per-email timeline and the live activity feed.
create table if not exists events (
  id           uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references recipients (id) on delete cascade,
  email_id     uuid not null references emails (id) on delete cascade,
  type         event_type not null,
  conf         confidence,
  detail       text,
  user_agent   text,
  ip           inet,
  created_at   timestamptz not null default now()
);

create table if not exists webhooks (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  name       text not null,
  kind       text not null,           -- 'Slack' | 'Discord' | 'n8n' | 'HTTP'
  url        text not null,
  enabled    boolean not null default true,
  created_at timestamptz not null default now()
);

-- ————— Indexes —————

create index if not exists idx_emails_user on emails (user_id, sent_at desc);
create index if not exists idx_recipients_email on recipients (email_id);
create index if not exists idx_events_email on events (email_id, created_at desc);
create index if not exists idx_events_recipient on events (recipient_id, created_at desc);
create index if not exists idx_links_recipient on links (recipient_id);

-- ————— Data API exposure —————
-- As of 2026-04-28, new public-schema tables are NOT auto-exposed to the Data
-- (REST) API. The dashboard reads with the publishable key as the `authenticated`
-- role, so grant table privileges to it explicitly; RLS below still scopes which
-- rows are visible. `anon` gets no access — the dashboard is authenticated-only.
-- The secret key uses a bypassrls role and is unaffected by these grants.

grant usage on schema public to authenticated;
grant select, insert, update, delete
  on emails, recipients, links, events, webhooks
  to authenticated;

-- ————— Row-level security —————
-- Users read/write only their own emails; child rows are gated through the
-- parent email's user_id. Every policy pairs an ownership predicate with the
-- `authenticated` role — `TO authenticated` alone would be authentication
-- without authorization (IDOR). FOR ALL policies carry WITH CHECK so a row can
-- never be inserted/reassigned to another user. The tracking server uses the
-- secret key, whose role bypasses RLS entirely, so pixel/click writes are
-- unaffected by these policies.

alter table emails     enable row level security;
alter table recipients enable row level security;
alter table links      enable row level security;
alter table events     enable row level security;
alter table webhooks   enable row level security;

do $$ begin
  create policy emails_owner on emails
    for all to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy recipients_owner on recipients
    for all to authenticated
    using (exists (select 1 from emails e where e.id = recipients.email_id and e.user_id = (select auth.uid())))
    with check (exists (select 1 from emails e where e.id = recipients.email_id and e.user_id = (select auth.uid())));
exception when duplicate_object then null; end $$;

do $$ begin
  create policy links_owner on links
    for all to authenticated
    using (exists (
      select 1 from recipients r join emails e on e.id = r.email_id
      where r.id = links.recipient_id and e.user_id = (select auth.uid())))
    with check (exists (
      select 1 from recipients r join emails e on e.id = r.email_id
      where r.id = links.recipient_id and e.user_id = (select auth.uid())));
exception when duplicate_object then null; end $$;

do $$ begin
  create policy events_owner on events
    for all to authenticated
    using (exists (select 1 from emails e where e.id = events.email_id and e.user_id = (select auth.uid())))
    with check (exists (select 1 from emails e where e.id = events.email_id and e.user_id = (select auth.uid())));
exception when duplicate_object then null; end $$;

do $$ begin
  create policy webhooks_owner on webhooks
    for all to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);
exception when duplicate_object then null; end $$;
