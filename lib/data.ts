/*
 * Sondar mock data layer — mirrors the Sondar.dc.html design source exactly.
 *
 * All values are fixed literals so server and client render identically (no
 * hydration drift). To wire a real backend, replace the fixture reads below
 * with Supabase queries (see lib/supabase.ts) while keeping these exported
 * shapes so page components don't need to change.
 *
 * Clock-time fields (`sentAt`, `TimelineEvent.t`, `Recipient.at`) are ISO
 * strings — render them with <ClientTime> (components/ClientTime.tsx) so
 * they display in the visitor's own timezone and 12-hour clock, not the
 * server's.
 */

/* ————— Shared vocabulary ————— */

export type EmailStatus =
  | "sent"
  | "delivered"
  | "opened"
  | "possible"
  | "clicked"
  | "none";

/** Confidence grade attached to opens/clicks. */
export type Confidence = "high" | "possible" | "none";

export type EventType = "sent" | "delivered" | "opened" | "clicked";

/* ————— Display metadata ————— */

export interface StatusMeta {
  label: string;
  /** text color */
  color: string;
  /** pill background */
  bg: string;
  /** dot color */
  dot: string;
}

export const STATUS_META: Record<EmailStatus, StatusMeta> = {
  sent: { label: "Sent", color: "#5C6470", bg: "#F1F0EB", dot: "#9aa0a8" },
  delivered: { label: "Delivered", color: "#5C6470", bg: "#F1F0EB", dot: "#5C6470" },
  opened: { label: "Opened", color: "#15803d", bg: "#EAF6EE", dot: "#16A34A" },
  possible: { label: "Possibly opened", color: "#b45309", bg: "#FBF1E3", dot: "#D97706" },
  clicked: { label: "Clicked", color: "#2f43a8", bg: "#EAEDFA", dot: "#3B5BDB" },
  none: { label: "—", color: "#9aa0a8", bg: "#F1F0EB", dot: "#c9c7c0" },
};

export function statusMeta(s: EmailStatus): StatusMeta {
  return STATUS_META[s] ?? STATUS_META.sent;
}

export interface ConfidenceMeta {
  label: string;
  /** dot / accent color */
  color: string;
  /** wash background */
  bg: string;
  /** text color on the wash */
  tc: string;
}

export const CONFIDENCE_META: Record<Confidence, ConfidenceMeta> = {
  high: { label: "High confidence", color: "#16A34A", bg: "#EAF6EE", tc: "#15803d" },
  possible: { label: "Possibly opened", color: "#D97706", bg: "#FBF1E3", tc: "#b45309" },
  none: { label: "No signal yet", color: "#c9c7c0", bg: "#F1F0EB", tc: "#9aa0a8" },
};

export function confidenceMeta(c: Confidence): ConfidenceMeta {
  return CONFIDENCE_META[c] ?? CONFIDENCE_META.none;
}

/* ————— Event iconography (timelines & feed) ————— */

export const EVENT_COLOR: Record<EventType, string> = {
  sent: "#0D7377",
  delivered: "#5C6470",
  opened: "#16A34A",
  clicked: "#3B5BDB",
};

export const EVENT_ICON: Record<EventType, string> = {
  sent: "↑",
  delivered: "✓",
  opened: "◉",
  clicked: "→",
};

export function eventColor(t: EventType): string {
  return EVENT_COLOR[t] ?? "#5C6470";
}

export function eventIcon(t: EventType): string {
  return EVENT_ICON[t] ?? "•";
}

/* ————— Tracked emails ————— */

export interface TimelineEvent {
  /** ISO timestamp — render via <ClientTime> for the visitor's local clock. */
  t: string;
  type: EventType;
  label: string;
  detail: string;
  conf: Confidence | null;
}

export interface Recipient {
  name: string;
  email: string;
  status: EmailStatus;
  conf: Confidence;
  opens: number;
  /** ISO timestamp of last open, or null if none yet. */
  at: string | null;
}

export interface TrackedEmail {
  id: string;
  subject: string;
  to: string;
  toEmail: string;
  /** additional recipients beyond `to`, for the "+N" label */
  extra: number;
  status: EmailStatus;
  /** ISO timestamp — render via <ClientTime> for the visitor's local clock. */
  sentAt: string;
  opens: number;
  clicks: number;
  conf: Confidence;
  recipients: Recipient[];
  timeline: TimelineEvent[];
}

export const emails: TrackedEmail[] = [
  {
    id: "e1",
    subject: "Q3 partnership proposal — next steps",
    to: "Dana Whitfield",
    toEmail: "dana@meridian.co",
    extra: 0,
    status: "clicked",
    sentAt: "2026-07-29T14:28:11Z",
    opens: 4,
    clicks: 1,
    conf: "high",
    recipients: [
      { name: "Dana Whitfield", email: "dana@meridian.co", status: "clicked", conf: "high", opens: 4, at: "2026-07-29T14:35:02Z" },
    ],
    timeline: [
      { t: "2026-07-29T14:28:11Z", type: "sent", label: "Sent from Gmail", detail: "proposal-v3.pdf attached", conf: null },
      { t: "2026-07-29T14:28:13Z", type: "delivered", label: "Delivered", detail: "Accepted by mx.google.com", conf: null },
      { t: "2026-07-29T14:32:07Z", type: "opened", label: "Opened", detail: "Gmail on macOS · Chrome", conf: "high" },
      { t: "2026-07-29T14:33:40Z", type: "opened", label: "Reopened", detail: "2nd view, same client", conf: "high" },
      { t: "2026-07-29T14:35:02Z", type: "clicked", label: "Clicked link", detail: "meridian.co/deck → 302", conf: "high" },
    ],
  },
  {
    id: "e2",
    subject: "Invoice #2041 — March retainer",
    to: "Priya Nair",
    toEmail: "priya@northloop.io",
    extra: 0,
    status: "opened",
    sentAt: "2026-07-29T11:02:00Z",
    opens: 2,
    clicks: 0,
    conf: "possible",
    recipients: [
      { name: "Priya Nair", email: "priya@northloop.io", status: "opened", conf: "possible", opens: 2, at: "2026-07-29T11:04:20Z" },
    ],
    timeline: [
      { t: "2026-07-29T11:02:00Z", type: "sent", label: "Sent from Gmail", detail: "invoice-2041.pdf attached", conf: null },
      { t: "2026-07-29T11:02:02Z", type: "delivered", label: "Delivered", detail: "Accepted by mx.northloop.io", conf: null },
      { t: "2026-07-29T11:04:20Z", type: "opened", label: "Possibly opened", detail: "Apple Mail Privacy proxy · prefetch", conf: "possible" },
    ],
  },
  {
    id: "e3",
    subject: "Design review — v2 handoff",
    to: "Marcus Lee",
    toEmail: "marcus@figstudio.com",
    extra: 2,
    status: "opened",
    sentAt: "2026-07-29T09:47:30Z",
    opens: 6,
    clicks: 2,
    conf: "high",
    recipients: [
      { name: "Marcus Lee", email: "marcus@figstudio.com", status: "clicked", conf: "high", opens: 3, at: "2026-07-29T09:51:10Z" },
      { name: "Sofia Reyes", email: "sofia@figstudio.com", status: "opened", conf: "high", opens: 2, at: "2026-07-29T10:12:44Z" },
      { name: "Tom Alvarez", email: "tom@figstudio.com", status: "possible", conf: "possible", opens: 1, at: "2026-07-29T10:40:00Z" },
    ],
    timeline: [
      { t: "2026-07-29T09:47:30Z", type: "sent", label: "Sent to 3 recipients", detail: "figstudio.com group", conf: null },
      { t: "2026-07-29T09:47:33Z", type: "delivered", label: "Delivered", detail: "All 3 accepted", conf: null },
      { t: "2026-07-29T09:51:10Z", type: "opened", label: "Marcus opened", detail: "Gmail on iOS", conf: "high" },
      { t: "2026-07-29T09:52:02Z", type: "clicked", label: "Marcus clicked", detail: "figstudio.com/v2 → 200", conf: "high" },
      { t: "2026-07-29T10:12:44Z", type: "opened", label: "Sofia opened", detail: "Gmail web · Chrome", conf: "high" },
    ],
  },
  {
    id: "e4",
    subject: "Re: Contract redlines (legal)",
    to: "Helena Voss",
    toEmail: "h.voss@brandt-legal.de",
    extra: 0,
    status: "delivered",
    sentAt: "2026-07-29T08:15:00Z",
    opens: 0,
    clicks: 0,
    conf: "none",
    recipients: [
      { name: "Helena Voss", email: "h.voss@brandt-legal.de", status: "delivered", conf: "none", opens: 0, at: null },
    ],
    timeline: [
      { t: "2026-07-29T08:15:00Z", type: "sent", label: "Sent from Gmail", detail: "redlines-final.docx attached", conf: null },
      { t: "2026-07-29T08:15:04Z", type: "delivered", label: "Delivered", detail: "Accepted by mx.brandt-legal.de", conf: null },
    ],
  },
  {
    id: "e5",
    subject: "Onboarding call — Thursday 3pm?",
    to: "Jules Okonkwo",
    toEmail: "jules@acme.io",
    extra: 0,
    status: "clicked",
    sentAt: "2026-07-28T16:40:00Z",
    opens: 3,
    clicks: 1,
    conf: "high",
    recipients: [
      { name: "Jules Okonkwo", email: "jules@acme.io", status: "clicked", conf: "high", opens: 3, at: "2026-07-28T16:58:11Z" },
    ],
    timeline: [
      { t: "2026-07-28T16:40:00Z", type: "sent", label: "Sent from Gmail", detail: "calendar link included", conf: null },
      { t: "2026-07-28T16:40:03Z", type: "delivered", label: "Delivered", detail: "Accepted by mx.acme.io", conf: null },
      { t: "2026-07-28T16:51:22Z", type: "opened", label: "Opened", detail: "Gmail on Android", conf: "high" },
      { t: "2026-07-28T16:58:11Z", type: "clicked", label: "Clicked", detail: "cal.sondar.dev/book → 200", conf: "high" },
    ],
  },
  {
    id: "e6",
    subject: "Monthly report — February metrics",
    to: "Board list",
    toEmail: "board@northloop.io",
    extra: 4,
    status: "opened",
    sentAt: "2026-07-28T10:00:00Z",
    opens: 9,
    clicks: 3,
    conf: "high",
    recipients: [
      { name: "Priya Nair", email: "priya@northloop.io", status: "clicked", conf: "high", opens: 2, at: "2026-07-28T10:04:00Z" },
      { name: "Alex Kim", email: "alex@northloop.io", status: "opened", conf: "high", opens: 3, at: "2026-07-28T10:15:00Z" },
      { name: "R. Osei", email: "osei@northloop.io", status: "possible", conf: "possible", opens: 1, at: "2026-07-28T11:00:00Z" },
    ],
    timeline: [
      { t: "2026-07-28T10:00:00Z", type: "sent", label: "Sent to 5 recipients", detail: "board@northloop.io", conf: null },
      { t: "2026-07-28T10:04:00Z", type: "clicked", label: "Priya clicked dashboard", detail: "app.northloop.io → 200", conf: "high" },
      { t: "2026-07-28T10:15:00Z", type: "opened", label: "Alex opened", detail: "Gmail web", conf: "high" },
    ],
  },
  {
    id: "e7",
    subject: "Following up on my last note",
    to: "Wei Chen",
    toEmail: "wei@vertexlabs.com",
    extra: 0,
    status: "sent",
    sentAt: "2026-07-28T09:12:00Z",
    opens: 0,
    clicks: 0,
    conf: "none",
    recipients: [
      { name: "Wei Chen", email: "wei@vertexlabs.com", status: "sent", conf: "none", opens: 0, at: null },
    ],
    timeline: [
      { t: "2026-07-28T09:12:00Z", type: "sent", label: "Sent from Gmail", detail: "plain follow-up", conf: null },
    ],
  },
  {
    id: "e8",
    subject: "Welcome to the beta 🎉",
    to: "Nina Torres",
    toEmail: "nina@studio-nine.co",
    extra: 0,
    status: "opened",
    sentAt: "2026-07-27T15:30:00Z",
    opens: 1,
    clicks: 0,
    conf: "possible",
    recipients: [
      { name: "Nina Torres", email: "nina@studio-nine.co", status: "possible", conf: "possible", opens: 1, at: "2026-07-27T15:44:00Z" },
    ],
    timeline: [
      { t: "2026-07-27T15:30:00Z", type: "sent", label: "Sent from Gmail", detail: "welcome sequence #1", conf: null },
      { t: "2026-07-27T15:30:02Z", type: "delivered", label: "Delivered", detail: "Accepted", conf: null },
      { t: "2026-07-27T15:44:00Z", type: "opened", label: "Possibly opened", detail: "Gmail image proxy · unconfirmed", conf: "possible" },
    ],
  },
];

export function getEmail(id: string): TrackedEmail | undefined {
  return emails.find((e) => e.id === id);
}

/** Ordered pipeline segments for an email's status (Sent → … → Clicked). */
export function pipelineSegments(status: EmailStatus): { color: string; reached: boolean }[] {
  const order: EventType[] = ["sent", "delivered", "opened", "clicked"];
  const norm: EventType = status === "possible" ? "opened" : (status === "none" ? "sent" : status);
  const idx = order.indexOf(norm);
  return order.map((step, i) => {
    const reached = i <= idx;
    let color = "#E7E5E0";
    if (reached) {
      color =
        step === "opened"
          ? status === "possible"
            ? "#D97706"
            : "#16A34A"
          : step === "clicked"
            ? "#3B5BDB"
            : "#0D7377";
    }
    return { color, reached };
  });
}

/** Two-letter initials from a display name. */
export function initials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/* ————— Live activity feed ————— */

export interface FeedSeed {
  /** Event row id — the key the live feed dedupes new arrivals on. */
  id: string;
  /** Parent email, so a feed row can link through to its timeline. */
  emailId: string | null;
  who: string;
  act: string;
  subj: string;
  type: EventType | "possible";
  /**
   * Mock fixtures use canned relative text ("12s ago"); lib/queries.ts's
   * live path passes an ISO timestamp instead — format it client-side.
   */
  ago: string;
  conf: Confidence;
}

export const feedSeeds: FeedSeed[] = [
  { id: "s1", emailId: null, who: "Dana Whitfield", act: "clicked a link in", subj: "Q3 partnership proposal", type: "clicked", ago: "just now", conf: "high" },
  { id: "s2", emailId: null, who: "Sofia Reyes", act: "opened", subj: "Design review — v2 handoff", type: "opened", ago: "12s ago", conf: "high" },
  { id: "s3", emailId: null, who: "Nina Torres", act: "possibly opened", subj: "Welcome to the beta", type: "possible", ago: "40s ago", conf: "possible" },
  { id: "s4", emailId: null, who: "Jules Okonkwo", act: "clicked a link in", subj: "Onboarding call", type: "clicked", ago: "1m ago", conf: "high" },
  { id: "s5", emailId: null, who: "Alex Kim", act: "opened", subj: "Monthly report — February", type: "opened", ago: "2m ago", conf: "high" },
  { id: "s6", emailId: null, who: "Priya Nair", act: "possibly opened", subj: "Invoice #2041", type: "possible", ago: "3m ago", conf: "possible" },
  { id: "s7", emailId: null, who: "Marcus Lee", act: "reopened", subj: "Design review — v2 handoff", type: "opened", ago: "4m ago", conf: "high" },
];

/** Dot color for a feed item, accounting for the "possible" pseudo-type. */
export function feedDot(type: FeedSeed["type"]): string {
  if (type === "possible") return "#D97706";
  return eventColor(type);
}

/* ————— Webhooks ————— */

/** The provider kinds a webhook endpoint can target. */
export const WEBHOOK_KINDS = ["Slack", "Discord", "n8n", "HTTP"] as const;
export type WebhookKind = (typeof WEBHOOK_KINDS)[number];

export interface Webhook {
  /** Row id for live rows; the fixture rows use a stable pseudo-id. */
  id: string;
  name: string;
  url: string;
  on: boolean;
  icon: string;
  kind: string;
}

/** Glyph for a provider kind, shared by the fixtures and the live read path. */
export function webhookIcon(kind: string): string {
  switch (kind) {
    case "Slack":
      return "💬";
    case "Discord":
      return "🎮";
    case "n8n":
      return "⚙";
    default:
      return "⇄";
  }
}

export const webhooks: Webhook[] = [
  { id: "sample-slack", name: "Slack — #sales-signals", url: "hooks.slack.com/services/T04…/B07…", on: true, icon: "💬", kind: "Slack" },
  { id: "sample-discord", name: "Discord — team alerts", url: "discord.com/api/webhooks/112…", on: true, icon: "🎮", kind: "Discord" },
  { id: "sample-n8n", name: "n8n — CRM automation", url: "n8n.local/webhook/sondar-open", on: true, icon: "⚙", kind: "n8n" },
  { id: "sample-http", name: "Generic endpoint", url: "api.internal.co/hooks/sondar", on: false, icon: "⇄", kind: "HTTP" },
];

/* ————— Analytics ————— */

export interface AnalyticsStat {
  label: string;
  val: string;
  delta: string;
  up: boolean;
  sub: string;
}

export interface AnalyticsBar {
  h: string;
  open: number;
  click: number;
  /** bar heights in px (value × 1.6) */
  openH: number;
  clickH: number;
  best: boolean;
}

export const analyticsStats: AnalyticsStat[] = [
  { label: "Open rate", val: "68.4%", delta: "+4.2", up: true, sub: "confirmed opens only" },
  { label: "Click rate", val: "23.1%", delta: "+1.8", up: true, sub: "the reliable signal" },
  { label: "Possible / filtered", val: "11.9%", delta: "-2.1", up: false, sub: "proxy loads excluded" },
  { label: "Median time-to-open", val: "6m 12s", delta: "-38s", up: true, sub: "across 214 sends" },
];

const AN_HOURS = ["6a", "8a", "10a", "12p", "2p", "4p", "6p", "8p"];
const AN_OPEN = [22, 54, 78, 61, 88, 72, 40, 28];
const AN_CLICK = [6, 18, 31, 20, 37, 26, 12, 7];

export const analyticsBars: AnalyticsBar[] = AN_HOURS.map((h, i) => ({
  h,
  open: AN_OPEN[i],
  click: AN_CLICK[i],
  openH: AN_OPEN[i] * 1.6,
  clickH: AN_CLICK[i] * 1.6,
  best: AN_OPEN[i] === 88,
}));

const AN_TREND = [58, 61, 55, 64, 70, 66, 72, 69, 74, 71, 78, 75, 80, 82];

export interface Spark {
  /** polyline points, in a 0–100 × 0–100 viewBox */
  pts: string;
  /** the same points closed into a fillable area */
  area: string;
}

/**
 * Project a series into the sparkline's 0–100 coordinate space.
 * A flat series (max === min) would divide by zero, so it renders mid-height.
 */
export function buildSpark(series: number[]): Spark {
  if (series.length < 2) return { pts: "", area: "" };
  const max = Math.max(...series);
  const min = Math.min(...series);
  const span = max - min;
  const pts = series
    .map((v, i) => {
      const x = (i / (series.length - 1)) * 100;
      const y = span === 0 ? 50 : 100 - ((v - min) / span) * 100;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return { pts, area: `0,100 ${pts} 100,100` };
}

export const analyticsSpark = buildSpark(AN_TREND);
export const analyticsBestTime = "2:00–4:00 PM";
