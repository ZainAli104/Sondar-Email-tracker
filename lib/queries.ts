/*
 * Read layer for the dashboard. Each function returns the SAME shape the page
 * components already consume from lib/data.ts (TrackedEmail, FeedSeed, etc.), so
 * pages only change from sync to async — no shape churn.
 *
 * When Supabase is not configured (no env keys) every function falls back to
 * the mock fixtures in lib/data.ts, so the site runs unchanged before a backend
 * is wired up. Once keys are present these read live rows.
 *
 * These run in Server Components against the anon client; RLS scopes rows to
 * the signed-in user. (Auth session wiring lands with the extension milestone;
 * until then the anon client sees whatever RLS + the current session allow.)
 */

import { getSupabase } from "@/lib/supabase";
import {
  emails as mockEmails,
  feedSeeds as mockFeed,
  webhooks as mockWebhooks,
  type Confidence,
  type EmailStatus,
  type EventType,
  type FeedSeed,
  type Recipient,
  type TimelineEvent,
  type TrackedEmail,
  type Webhook,
} from "@/lib/data";

function fmtClock(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-GB", { hour12: false });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toTimeline(rows: any[]): TimelineEvent[] {
  return rows.map((e) => ({
    t: fmtClock(e.created_at),
    type: e.type as EventType,
    label: e.type === "opened" ? "Opened" : e.type === "clicked" ? "Clicked link" : e.type,
    detail: e.detail ?? "",
    conf: (e.conf as Confidence) ?? null,
  }));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toRecipient(r: any): Recipient {
  return {
    name: r.name,
    email: r.address,
    status: r.status as EmailStatus,
    conf: r.conf as Confidence,
    opens: r.opens ?? 0,
    at: r.last_open_at ? fmtClock(r.last_open_at) : "—",
  };
}

export async function listEmails(): Promise<TrackedEmail[]> {
  const sb = getSupabase();
  if (!sb) return mockEmails;

  const { data, error } = await sb
    .from("emails")
    .select(
      "id,subject,status,conf,opens,clicks,sent_at,recipients(name,address,status,conf,opens,last_open_at),events(type,conf,detail,created_at)",
    )
    .order("sent_at", { ascending: false });

  if (error || !data) return mockEmails;

  return data.map((e): TrackedEmail => {
    const recips = (e.recipients ?? []).map(toRecipient);
    const first = recips[0];
    return {
      id: e.id,
      subject: e.subject,
      to: first?.name ?? "—",
      toEmail: first?.email ?? "",
      extra: Math.max(0, recips.length - 1),
      status: e.status as EmailStatus,
      sentAt: new Date(e.sent_at).toLocaleString(),
      opens: e.opens ?? 0,
      clicks: e.clicks ?? 0,
      conf: e.conf as Confidence,
      recipients: recips,
      timeline: toTimeline(
        [...(e.events ?? [])].sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
        ),
      ),
    };
  });
}

export async function getEmailById(id: string): Promise<TrackedEmail | undefined> {
  const sb = getSupabase();
  if (!sb) return mockEmails.find((e) => e.id === id);
  const all = await listEmails();
  return all.find((e) => e.id === id);
}

export async function listFeed(): Promise<FeedSeed[]> {
  const sb = getSupabase();
  if (!sb) return mockFeed;

  const { data, error } = await sb
    .from("events")
    .select("type,conf,detail,created_at,recipients(name),emails(subject)")
    .in("type", ["opened", "clicked"])
    .order("created_at", { ascending: false })
    .limit(20);

  if (error || !data?.length) return mockFeed;

  return data.map((e): FeedSeed => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ev = e as any;
    const clicked = ev.type === "clicked";
    const possible = ev.conf === "possible";
    return {
      who: ev.recipients?.name ?? "Someone",
      act: clicked ? "clicked a link in" : possible ? "possibly opened" : "opened",
      subj: ev.emails?.subject ?? "",
      type: clicked ? "clicked" : possible ? "possible" : "opened",
      ago: fmtClock(ev.created_at),
      conf: (ev.conf as Confidence) ?? "high",
    };
  });
}

export async function listWebhooks(): Promise<Webhook[]> {
  const sb = getSupabase();
  if (!sb) return mockWebhooks;

  const { data, error } = await sb.from("webhooks").select("name,url,enabled,kind");
  if (error || !data?.length) return mockWebhooks;

  return data.map((w): Webhook => ({
    name: w.name,
    url: w.url,
    on: w.enabled,
    kind: w.kind,
    icon: w.kind === "Slack" ? "💬" : w.kind === "Discord" ? "🎮" : w.kind === "n8n" ? "⚙" : "⇄",
  }));
}
