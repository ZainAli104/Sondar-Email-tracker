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
  analyticsBars as mockBars,
  analyticsBestTime as mockBestTime,
  analyticsSpark as mockSpark,
  analyticsStats as mockStats,
  buildSpark,
  emails as mockEmails,
  feedSeeds as mockFeed,
  webhooks as mockWebhooks,
  webhookIcon,
  type AnalyticsBar,
  type AnalyticsStat,
  type Spark,
  type Confidence,
  type EmailStatus,
  type EventType,
  type FeedSeed,
  type Recipient,
  type TimelineEvent,
  type TrackedEmail,
  type Webhook,
} from "@/lib/data";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toTimeline(rows: any[]): TimelineEvent[] {
  return rows.map((e) => ({
    t: e.created_at,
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
    at: r.last_open_at ?? null,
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
      sentAt: e.sent_at,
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
    .select("id,email_id,type,conf,detail,created_at,recipients(name),emails(subject)")
    .in("type", ["opened", "clicked"])
    .order("created_at", { ascending: false })
    .limit(50);

  if (error || !data) return [];

  return data.map((e): FeedSeed => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ev = e as any;
    const clicked = ev.type === "clicked";
    const possible = ev.conf === "possible";
    return {
      id: ev.id,
      emailId: ev.email_id,
      who: ev.recipients?.name ?? "Someone",
      act: clicked ? "clicked a link in" : possible ? "possibly opened" : "opened",
      subj: ev.emails?.subject ?? "",
      type: clicked ? "clicked" : possible ? "possible" : "opened",
      ago: ev.created_at,
      conf: (ev.conf as Confidence) ?? "high",
    };
  });
}

export async function listWebhooks(): Promise<Webhook[]> {
  const live = await liveClient();
  if (!live) return mockWebhooks;

  const { data, error } = await live.sb
    .from("webhooks")
    .select("id,name,url,enabled,kind")
    .order("created_at", { ascending: true });
  if (error || !data) return [];

  return data.map(
    (w): Webhook => ({
      id: w.id,
      name: w.name,
      url: w.url,
      on: w.enabled,
      kind: w.kind,
      icon: webhookIcon(w.kind),
    }),
  );
}

/* ————— Analytics —————
 *
 * Every figure below is derived from `events` rows, not from the rolled-up
 * counters on `emails`, because the honest split the product sells — confirmed
 * vs. merely possible — only exists at event granularity.
 *
 * Vocabulary used consistently here:
 *   confirmed open = an `opened` event graded `high`
 *   possible open  = an `opened` event graded `possible` (proxy / MPP prefetch)
 * Self-opens never reach the table at all; recordOpen drops them on the way in.
 */

export interface AnalyticsData {
  live: boolean;
  stats: AnalyticsStat[];
  bars: AnalyticsBar[];
  spark: Spark;
  bestTime: string;
  /** True when there are simply no events yet — the page shows an empty state. */
  empty: boolean;
}

/** Hour buckets on the "best send times" axis, matching the design source. */
const HOUR_BUCKETS = [6, 8, 10, 12, 14, 16, 18, 20];
const HOUR_LABELS = ["6a", "8a", "10a", "12p", "2p", "4p", "6p", "8p"];
const TREND_DAYS = 14;

/** Index of the two-hour bucket an hour-of-day falls into, or -1 if outside. */
function bucketOf(hour: number): number {
  for (let i = HOUR_BUCKETS.length - 1; i >= 0; i--) {
    if (hour >= HOUR_BUCKETS[i] && hour < HOUR_BUCKETS[i] + 2) return i;
  }
  return -1;
}

function pct(n: number, d: number): number {
  return d > 0 ? (n / d) * 100 : 0;
}

/** "6a" → "6:00–8:00 AM", for the peak-window readout. */
function windowLabel(i: number): string {
  const start = HOUR_BUCKETS[i];
  const end = start + 2;
  const fmt = (h: number) =>
    `${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? "AM" : "PM"}`;
  // Both ends share a meridiem in every bucket except the one spanning noon.
  const a = fmt(start);
  const b = fmt(end);
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)}–${b}` : `${a}–${b}`;
}

function humanDuration(ms: number): string {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ${m % 60}m`;
  return `${Math.floor(h / 24)}d ${h % 24}h`;
}

function median(xs: number[]): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/**
 * Everything the analytics page renders. Falls back to the design-source
 * fixtures only when we're not showing live data at all (signed out / no keys);
 * a signed-in user with no events gets real zeroes and an empty-state hint,
 * never borrowed numbers.
 */
export async function analyticsData(): Promise<AnalyticsData> {
  const live = await liveClient();
  if (!live) {
    return {
      live: false,
      stats: mockStats,
      bars: mockBars,
      spark: mockSpark,
      bestTime: mockBestTime,
      empty: false,
    };
  }

  // Two reads: the send side (denominators, time-to-open baseline) and the
  // engagement side (numerators, graded).
  const [recipRes, eventRes] = await Promise.all([
    live.sb
      .from("recipients")
      .select("id,first_open_at,emails!inner(sent_at)"),
    live.sb
      .from("events")
      .select("type,conf,created_at,recipient_id")
      .in("type", ["opened", "clicked"]),
  ]);

  if (recipRes.error || eventRes.error) {
    return {
      live: true,
      stats: emptyStats(),
      bars: emptyBars(),
      spark: buildSpark([]),
      bestTime: "—",
      empty: true,
    };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recips = (recipRes.data ?? []) as any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const events = (eventRes.data ?? []) as any[];

  const sends = recips.length;
  if (!sends) {
    return {
      live: true,
      stats: emptyStats(),
      bars: emptyBars(),
      spark: buildSpark([]),
      bestTime: "—",
      empty: true,
    };
  }

  // A recipient is counted once per category, however many times they opened —
  // these are rates over people reached, not raw event volume.
  const confirmedOpeners = new Set<string>();
  const possibleOpeners = new Set<string>();
  const clickers = new Set<string>();

  for (const ev of events) {
    if (ev.type === "clicked") {
      clickers.add(ev.recipient_id);
    } else if (ev.conf === "high") {
      confirmedOpeners.add(ev.recipient_id);
    } else if (ev.conf === "possible") {
      possibleOpeners.add(ev.recipient_id);
    }
  }
  // A confirmed open outranks a possible one for the same recipient.
  for (const id of confirmedOpeners) possibleOpeners.delete(id);

  // Time-to-open, measured from the parent email's send time.
  const deltas: number[] = [];
  for (const r of recips) {
    const sentAt = r.emails?.sent_at;
    if (!r.first_open_at || !sentAt) continue;
    const d = new Date(r.first_open_at).getTime() - new Date(sentAt).getTime();
    if (d >= 0) deltas.push(d);
  }

  const openRate = pct(confirmedOpeners.size, sends);
  const clickRate = pct(clickers.size, sends);
  const possibleRate = pct(possibleOpeners.size, sends);

  const stats: AnalyticsStat[] = [
    {
      label: "Open rate",
      val: `${openRate.toFixed(1)}%`,
      delta: "",
      up: true,
      sub: `${confirmedOpeners.size} confirmed of ${sends} sent`,
    },
    {
      label: "Click rate",
      val: `${clickRate.toFixed(1)}%`,
      delta: "",
      up: true,
      sub: `${clickers.size} recipient${clickers.size === 1 ? "" : "s"} clicked`,
    },
    {
      label: "Possible / filtered",
      val: `${possibleRate.toFixed(1)}%`,
      delta: "",
      up: false,
      sub: `${possibleOpeners.size} proxy-loaded, not counted above`,
    },
    {
      label: "Median time-to-open",
      val: deltas.length ? humanDuration(median(deltas)) : "—",
      delta: "",
      up: true,
      sub: deltas.length
        ? `across ${deltas.length} confirmed open${deltas.length === 1 ? "" : "s"}`
        : "no opens yet",
    },
  ];

  // ——— Bars: engagement by the hour the email was SENT ———
  // Denominator is recipients sent in that bucket; numerators are the ones who
  // then opened/clicked. That answers "when should I send?", not "when do
  // people read?".
  const sentPer = new Array(HOUR_BUCKETS.length).fill(0);
  const openPer = new Array(HOUR_BUCKETS.length).fill(0);
  const clickPer = new Array(HOUR_BUCKETS.length).fill(0);

  for (const r of recips) {
    const sentAt = r.emails?.sent_at;
    if (!sentAt) continue;
    const b = bucketOf(new Date(sentAt).getHours());
    if (b < 0) continue;
    sentPer[b]++;
    if (confirmedOpeners.has(r.id)) openPer[b]++;
    if (clickers.has(r.id)) clickPer[b]++;
  }

  const openRates = sentPer.map((n, i) => pct(openPer[i], n));
  const clickRates = sentPer.map((n, i) => pct(clickPer[i], n));

  // "Best time to send" is a recommendation, so it needs a sample behind it —
  // one recipient who happened to open is 100% and would otherwise beat a
  // bucket with nine sends at 78%. Below the threshold we say we don't know
  // yet rather than pointing the user at noise.
  const PEAK_MIN_SENDS = 3;
  let peak = -1;
  for (let i = 0; i < sentPer.length; i++) {
    if (sentPer[i] < PEAK_MIN_SENDS) continue;
    if (peak < 0 || openRates[i] > openRates[peak]) peak = i;
  }
  // The bar highlight tracks the same qualified peak.
  const hasPeak = peak >= 0;

  const bars: AnalyticsBar[] = HOUR_LABELS.map((h, i) => ({
    h,
    open: Math.round(openRates[i]),
    click: Math.round(clickRates[i]),
    openH: openRates[i] * 1.6,
    clickH: clickRates[i] * 1.6,
    best: hasPeak && i === peak,
  }));

  // ——— Spark: confirmed open rate per day over the trailing fortnight ———
  const dayKey = (d: Date) => d.toISOString().slice(0, 10);
  const days: string[] = [];
  const today = new Date();
  for (let i = TREND_DAYS - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push(dayKey(d));
  }
  const idxOfDay = new Map(days.map((d, i) => [d, i]));

  const sentByDay = new Array(TREND_DAYS).fill(0);
  const openByDay = new Array(TREND_DAYS).fill(0);
  for (const r of recips) {
    const sentAt = r.emails?.sent_at;
    if (!sentAt) continue;
    const i = idxOfDay.get(dayKey(new Date(sentAt)));
    if (i === undefined) continue;
    sentByDay[i]++;
    if (confirmedOpeners.has(r.id)) openByDay[i]++;
  }
  // A day with no sends has no open rate — plotting it as 0% draws a crash to
  // the floor that never happened. Carry the last known rate across the gap
  // instead, and only start the line once there's a real data point.
  const trend: number[] = [];
  let last: number | null = null;
  for (let i = 0; i < TREND_DAYS; i++) {
    if (sentByDay[i] > 0) last = pct(openByDay[i], sentByDay[i]);
    if (last !== null) trend.push(last);
  }

  return {
    live: true,
    stats,
    bars,
    // Two points minimum, otherwise there's no line to draw.
    spark: buildSpark(trend.length >= 2 ? trend : []),
    bestTime: hasPeak ? windowLabel(peak) : "—",
    empty: events.length === 0,
  };
}

function emptyStats(): AnalyticsStat[] {
  return [
    { label: "Open rate", val: "—", delta: "", up: true, sub: "no sends yet" },
    { label: "Click rate", val: "—", delta: "", up: true, sub: "no sends yet" },
    { label: "Possible / filtered", val: "—", delta: "", up: false, sub: "nothing filtered yet" },
    { label: "Median time-to-open", val: "—", delta: "", up: true, sub: "no opens yet" },
  ];
}

function emptyBars(): AnalyticsBar[] {
  return HOUR_LABELS.map((h) => ({
    h,
    open: 0,
    click: 0,
    openH: 0,
    clickH: 0,
    best: false,
  }));
}
