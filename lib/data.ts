/*
 * Sondar mock data layer — mirrors the Sondar.dc.html design source exactly.
 *
 * All values are fixed literals so server and client render identically (no
 * hydration drift). To wire a real backend, replace the fixture reads below
 * with Supabase queries (see lib/supabase.ts) while keeping these exported
 * shapes so page components don't need to change.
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
  at: string;
}

export interface TrackedEmail {
  id: string;
  subject: string;
  to: string;
  toEmail: string;
  /** additional recipients beyond `to`, for the "+N" label */
  extra: number;
  status: EmailStatus;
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
    sentAt: "Today 14:28",
    opens: 4,
    clicks: 1,
    conf: "high",
    recipients: [
      { name: "Dana Whitfield", email: "dana@meridian.co", status: "clicked", conf: "high", opens: 4, at: "14:35:02" },
    ],
    timeline: [
      { t: "14:28:11", type: "sent", label: "Sent from Gmail", detail: "proposal-v3.pdf attached", conf: null },
      { t: "14:28:13", type: "delivered", label: "Delivered", detail: "Accepted by mx.google.com", conf: null },
      { t: "14:32:07", type: "opened", label: "Opened", detail: "Gmail on macOS · Chrome", conf: "high" },
      { t: "14:33:40", type: "opened", label: "Reopened", detail: "2nd view, same client", conf: "high" },
      { t: "14:35:02", type: "clicked", label: "Clicked link", detail: "meridian.co/deck → 302", conf: "high" },
    ],
  },
  {
    id: "e2",
    subject: "Invoice #2041 — March retainer",
    to: "Priya Nair",
    toEmail: "priya@northloop.io",
    extra: 0,
    status: "opened",
    sentAt: "Today 11:02",
    opens: 2,
    clicks: 0,
    conf: "possible",
    recipients: [
      { name: "Priya Nair", email: "priya@northloop.io", status: "opened", conf: "possible", opens: 2, at: "11:04:20" },
    ],
    timeline: [
      { t: "11:02:00", type: "sent", label: "Sent from Gmail", detail: "invoice-2041.pdf attached", conf: null },
      { t: "11:02:02", type: "delivered", label: "Delivered", detail: "Accepted by mx.northloop.io", conf: null },
      { t: "11:04:20", type: "opened", label: "Possibly opened", detail: "Apple Mail Privacy proxy · prefetch", conf: "possible" },
    ],
  },
  {
    id: "e3",
    subject: "Design review — v2 handoff",
    to: "Marcus Lee",
    toEmail: "marcus@figstudio.com",
    extra: 2,
    status: "opened",
    sentAt: "Today 09:47",
    opens: 6,
    clicks: 2,
    conf: "high",
    recipients: [
      { name: "Marcus Lee", email: "marcus@figstudio.com", status: "clicked", conf: "high", opens: 3, at: "09:51:10" },
      { name: "Sofia Reyes", email: "sofia@figstudio.com", status: "opened", conf: "high", opens: 2, at: "10:12:44" },
      { name: "Tom Alvarez", email: "tom@figstudio.com", status: "possible", conf: "possible", opens: 1, at: "10:40:00" },
    ],
    timeline: [
      { t: "09:47:30", type: "sent", label: "Sent to 3 recipients", detail: "figstudio.com group", conf: null },
      { t: "09:47:33", type: "delivered", label: "Delivered", detail: "All 3 accepted", conf: null },
      { t: "09:51:10", type: "opened", label: "Marcus opened", detail: "Gmail on iOS", conf: "high" },
      { t: "09:52:02", type: "clicked", label: "Marcus clicked", detail: "figstudio.com/v2 → 200", conf: "high" },
      { t: "10:12:44", type: "opened", label: "Sofia opened", detail: "Gmail web · Chrome", conf: "high" },
    ],
  },
  {
    id: "e4",
    subject: "Re: Contract redlines (legal)",
    to: "Helena Voss",
    toEmail: "h.voss@brandt-legal.de",
    extra: 0,
    status: "delivered",
    sentAt: "Today 08:15",
    opens: 0,
    clicks: 0,
    conf: "none",
    recipients: [
      { name: "Helena Voss", email: "h.voss@brandt-legal.de", status: "delivered", conf: "none", opens: 0, at: "—" },
    ],
    timeline: [
      { t: "08:15:00", type: "sent", label: "Sent from Gmail", detail: "redlines-final.docx attached", conf: null },
      { t: "08:15:04", type: "delivered", label: "Delivered", detail: "Accepted by mx.brandt-legal.de", conf: null },
    ],
  },
  {
    id: "e5",
    subject: "Onboarding call — Thursday 3pm?",
    to: "Jules Okonkwo",
    toEmail: "jules@acme.io",
    extra: 0,
    status: "clicked",
    sentAt: "Yest 16:40",
    opens: 3,
    clicks: 1,
    conf: "high",
    recipients: [
      { name: "Jules Okonkwo", email: "jules@acme.io", status: "clicked", conf: "high", opens: 3, at: "16:58:11" },
    ],
    timeline: [
      { t: "16:40:00", type: "sent", label: "Sent from Gmail", detail: "calendar link included", conf: null },
      { t: "16:40:03", type: "delivered", label: "Delivered", detail: "Accepted by mx.acme.io", conf: null },
      { t: "16:51:22", type: "opened", label: "Opened", detail: "Gmail on Android", conf: "high" },
      { t: "16:58:11", type: "clicked", label: "Clicked", detail: "cal.sondar.dev/book → 200", conf: "high" },
    ],
  },
  {
    id: "e6",
    subject: "Monthly report — February metrics",
    to: "Board list",
    toEmail: "board@northloop.io",
    extra: 4,
    status: "opened",
    sentAt: "Yest 10:00",
    opens: 9,
    clicks: 3,
    conf: "high",
    recipients: [
      { name: "Priya Nair", email: "priya@northloop.io", status: "clicked", conf: "high", opens: 2, at: "10:04:00" },
      { name: "Alex Kim", email: "alex@northloop.io", status: "opened", conf: "high", opens: 3, at: "10:15:00" },
      { name: "R. Osei", email: "osei@northloop.io", status: "possible", conf: "possible", opens: 1, at: "11:00:00" },
    ],
    timeline: [
      { t: "10:00:00", type: "sent", label: "Sent to 5 recipients", detail: "board@northloop.io", conf: null },
      { t: "10:04:00", type: "clicked", label: "Priya clicked dashboard", detail: "app.northloop.io → 200", conf: "high" },
      { t: "10:15:00", type: "opened", label: "Alex opened", detail: "Gmail web", conf: "high" },
    ],
  },
  {
    id: "e7",
    subject: "Following up on my last note",
    to: "Wei Chen",
    toEmail: "wei@vertexlabs.com",
    extra: 0,
    status: "sent",
    sentAt: "Yest 09:12",
    opens: 0,
    clicks: 0,
    conf: "none",
    recipients: [
      { name: "Wei Chen", email: "wei@vertexlabs.com", status: "sent", conf: "none", opens: 0, at: "—" },
    ],
    timeline: [
      { t: "09:12:00", type: "sent", label: "Sent from Gmail", detail: "plain follow-up", conf: null },
    ],
  },
  {
    id: "e8",
    subject: "Welcome to the beta 🎉",
    to: "Nina Torres",
    toEmail: "nina@studio-nine.co",
    extra: 0,
    status: "opened",
    sentAt: "Mon 15:30",
    opens: 1,
    clicks: 0,
    conf: "possible",
    recipients: [
      { name: "Nina Torres", email: "nina@studio-nine.co", status: "possible", conf: "possible", opens: 1, at: "15:44:00" },
    ],
    timeline: [
      { t: "15:30:00", type: "sent", label: "Sent from Gmail", detail: "welcome sequence #1", conf: null },
      { t: "15:30:02", type: "delivered", label: "Delivered", detail: "Accepted", conf: null },
      { t: "15:44:00", type: "opened", label: "Possibly opened", detail: "Gmail image proxy · unconfirmed", conf: "possible" },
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
  who: string;
  act: string;
  subj: string;
  type: EventType | "possible";
  ago: string;
  conf: Confidence;
}

export const feedSeeds: FeedSeed[] = [
  { who: "Dana Whitfield", act: "clicked a link in", subj: "Q3 partnership proposal", type: "clicked", ago: "just now", conf: "high" },
  { who: "Sofia Reyes", act: "opened", subj: "Design review — v2 handoff", type: "opened", ago: "12s ago", conf: "high" },
  { who: "Nina Torres", act: "possibly opened", subj: "Welcome to the beta", type: "possible", ago: "40s ago", conf: "possible" },
  { who: "Jules Okonkwo", act: "clicked a link in", subj: "Onboarding call", type: "clicked", ago: "1m ago", conf: "high" },
  { who: "Alex Kim", act: "opened", subj: "Monthly report — February", type: "opened", ago: "2m ago", conf: "high" },
  { who: "Priya Nair", act: "possibly opened", subj: "Invoice #2041", type: "possible", ago: "3m ago", conf: "possible" },
  { who: "Marcus Lee", act: "reopened", subj: "Design review — v2 handoff", type: "opened", ago: "4m ago", conf: "high" },
];

/** Dot color for a feed item, accounting for the "possible" pseudo-type. */
export function feedDot(type: FeedSeed["type"]): string {
  if (type === "possible") return "#D97706";
  return eventColor(type);
}

/* ————— Webhooks ————— */

export interface Webhook {
  name: string;
  url: string;
  on: boolean;
  icon: string;
  kind: string;
}

export const webhooks: Webhook[] = [
  { name: "Slack — #sales-signals", url: "hooks.slack.com/services/T04…/B07…", on: true, icon: "💬", kind: "Slack" },
  { name: "Discord — team alerts", url: "discord.com/api/webhooks/112…", on: true, icon: "🎮", kind: "Discord" },
  { name: "n8n — CRM automation", url: "n8n.local/webhook/sondar-open", on: true, icon: "⚙", kind: "n8n" },
  { name: "Generic endpoint", url: "api.internal.co/hooks/sondar", on: false, icon: "⇄", kind: "HTTP" },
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

function buildSpark() {
  const max = Math.max(...AN_TREND);
  const min = Math.min(...AN_TREND);
  const pts = AN_TREND.map((v, i) => {
    const x = (i / (AN_TREND.length - 1)) * 100;
    const y = 100 - ((v - min) / (max - min)) * 100;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  return { pts, area: `0,100 ${pts} 100,100` };
}

export const analyticsSpark = buildSpark();
export const analyticsBestTime = "2:00–4:00 PM";
