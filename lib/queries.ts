/*
 * Read layer for the dashboard. Each function returns the SAME shape the page
 * components already consume from lib/data.ts (TrackedEmail, FeedSeed, etc.).
 *
 * Data source rules — deliberately strict, because a tracking product that
 * invents activity is worse than one that shows nothing:
 *
 *   - Signed in  → real rows only. An empty result stays empty; we never pad
 *                  it out with fixtures. `isLive` is true.
 *   - Signed out
 *     or no keys → mock fixtures, so the marketing site and a fresh clone
 *                  still render something. `isLive` is false, and the UI
 *                  labels it as sample data.
 *
 * Queries run through lib/supabase/server.ts, which attaches the user's
 * session cookies. That makes `auth.uid()` resolve inside the RLS policies in
 * supabase/schema.sql, which is what scopes rows to the signed-in user.
 */

import { createClient, getAuthedUser } from "@/lib/supabase/server";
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
    label:
      e.type === "opened"
        ? "Opened"
        : e.type === "clicked"
          ? "Clicked link"
          : e.type === "delivered"
            ? "Delivered"
            : e.type === "sent"
              ? "Sent"
              : e.type,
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

/**
 * Resolve a session-bound client, or null when we should serve mock data.
 * Returning null covers both "no keys configured" and "not signed in".
 */
async function liveClient() {
  const user = await getAuthedUser();
  if (!user) return null;
  const sb = await createClient();
  if (!sb) return null;
  return { sb, user };
}

/** True when the dashboard is showing real, user-owned rows. */
export async function isLive(): Promise<boolean> {
  return (await liveClient()) !== null;
}

export interface InboxSummary {
  total: number;
  opened: number;
  clicked: number;
  possible: number;
}

export function summarize(list: TrackedEmail[]): InboxSummary {
  return {
    total: list.length,
    opened: list.filter((e) => e.status === "opened").length,
    clicked: list.filter((e) => e.status === "clicked").length,
    possible: list.filter((e) => e.status === "possible").length,
  };
}

export async function listEmails(): Promise<TrackedEmail[]> {
  const live = await liveClient();
  if (!live) return mockEmails;

  const { data, error } = await live.sb
    .from("emails")
    .select(
      "id,subject,status,conf,opens,clicks,sent_at,recipients(name,address,status,conf,opens,last_open_at),events(type,conf,detail,created_at)",
    )
    .order("sent_at", { ascending: false });

  // A real error surfaces as an empty inbox rather than fake rows.
  if (error || !data) return [];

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
          (a, b) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
        ),
      ),
    };
  });
}

export async function getEmailById(
  id: string,
): Promise<TrackedEmail | undefined> {
  const live = await liveClient();
  if (!live) return mockEmails.find((e) => e.id === id);
  const all = await listEmails();
  return all.find((e) => e.id === id);
}

export async function listFeed(): Promise<FeedSeed[]> {
  const live = await liveClient();
  if (!live) return mockFeed;

  const { data, error } = await live.sb
    .from("events")
    .select("type,conf,detail,created_at,recipients(name),emails(subject)")
    .in("type", ["opened", "clicked"])
    .order("created_at", { ascending: false })
    .limit(20);

  if (error || !data) return [];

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
  const live = await liveClient();
  if (!live) return mockWebhooks;

  const { data, error } = await live.sb
    .from("webhooks")
    .select("name,url,enabled,kind");
  if (error || !data) return [];

  return data.map(
    (w): Webhook => ({
      name: w.name,
      url: w.url,
      on: w.enabled,
      kind: w.kind,
      icon:
        w.kind === "Slack"
          ? "💬"
          : w.kind === "Discord"
            ? "🎮"
            : w.kind === "n8n"
              ? "⚙"
              : "⇄",
    }),
  );
}

/** Aggregates for the analytics page, computed from live rows when available. */
export async function analyticsSummary() {
  const list = await listEmails();
  const live = await isLive();
  const totalOpens = list.reduce((n, e) => n + e.opens, 0);
  const totalClicks = list.reduce((n, e) => n + e.clicks, 0);
  const confirmed = list.filter((e) => e.conf === "high").length;
  return {
    live,
    tracked: list.length,
    opens: totalOpens,
    clicks: totalClicks,
    confirmed,
    openRate: list.length
      ? Math.round((list.filter((e) => e.status === "opened" || e.status === "clicked").length / list.length) * 100)
      : 0,
  };
}
