import {
  confidenceMeta,
  eventIcon,
  pipelineSegments,
  statusMeta,
  type Confidence,
  type EmailStatus,
  type EventType,
} from "@/lib/data";

/* ————————————————————————————————————————————————
   Sondar shared design vocabulary.
   These primitives must stay visually identical between the
   landing page and the dashboard — see CLAUDE.md.
   ———————————————————————————————————————————————— */

/* ————— Brand mark: concentric sonar rings + origin dot ————— */

export function Logo({
  size = 26,
  color = "var(--teal)",
  dark = false,
}: {
  size?: number;
  color?: string;
  /** compact 2-ring variant used in the footer */
  dark?: boolean;
}) {
  const inset = Math.round(size * 0.23);
  return (
    <div
      className="relative grid place-items-center"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 rounded-full"
        style={{ border: `2px solid ${color}` }}
      />
      {!dark && (
        <div
          className="absolute rounded-full opacity-45"
          style={{ inset, border: `2px solid ${color}` }}
        />
      )}
      <div
        className="rounded-full"
        style={{
          width: dark ? 5 : 6,
          height: dark ? 5 : 6,
          background: color,
        }}
      />
    </div>
  );
}

export function Wordmark({
  size = 18,
  color = "var(--ink)",
  markColor = "var(--teal)",
  markSize = 26,
}: {
  size?: number;
  color?: string;
  markColor?: string;
  markSize?: number;
}) {
  return (
    <span className="flex items-center gap-[11px]">
      <Logo size={markSize} color={markColor} />
      <span
        className="font-extrabold tracking-[-0.02em]"
        style={{ fontSize: size, color }}
      >
        Sondar
      </span>
    </span>
  );
}

/* ————— Status pill ————— */

export function StatusPill({ status }: { status: EmailStatus }) {
  const m = statusMeta(status);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-[20px] px-2.5 py-1 text-[11.5px] font-semibold"
      style={{ background: m.bg, color: m.color }}
    >
      <span
        className="size-1.5 rounded-full"
        style={{ background: m.dot }}
      />
      {m.label}
    </span>
  );
}

/* ————— Pipeline segments (4-step Sent → Clicked bar) ————— */

export function Pipeline({ status }: { status: EmailStatus }) {
  const segs = pipelineSegments(status);
  return (
    <div className="flex w-[22px] flex-col gap-0.5">
      {segs.map((s, i) => (
        <span
          key={i}
          className="h-[3px] rounded-[2px]"
          style={{ background: s.color }}
        />
      ))}
    </div>
  );
}

/* ————— Confidence badge — the brand's honesty made visible ————— */

const CONFIDENCE_WHY: Record<Confidence, string> = {
  high: "Pixel loaded from a real client IP, or a link was clicked. This is a person, reading your email.",
  possible:
    "A privacy proxy prefetched the pixel. Could be a read, could be a machine — we won't pretend to know.",
  none: "Delivered, but nothing back yet. An honest blank beats a fabricated open.",
};

/**
 * The "high confidence" vs "possibly opened" badge with a hover/focus
 * tooltip explaining *why*. The single most brand-critical component.
 */
export function ConfidenceBadge({
  confidence,
  compact = false,
}: {
  confidence: Confidence;
  compact?: boolean;
}) {
  const m = confidenceMeta(confidence);
  const label = compact ? confidence.toUpperCase() : m.label;
  return (
    <span className="group/conf relative inline-flex align-middle">
      <button
        type="button"
        className="inline-flex cursor-help items-center gap-1.5 rounded-[20px] px-2.5 py-1 text-[11px] font-bold"
        style={{ background: m.bg, color: m.tc }}
        aria-label={`${m.label}. ${CONFIDENCE_WHY[confidence]}`}
      >
        <span className="size-1.5 rounded-full" style={{ background: m.color }} />
        {label}
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 top-full z-50 mt-2 w-64 -translate-x-1/2 rounded-lg bg-ink p-3 text-left font-sans text-xs leading-relaxed text-white opacity-0 shadow-xl transition-opacity duration-150 group-hover/conf:opacity-100 group-focus-within/conf:opacity-100"
      >
        <span className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-white/50">
          why {confidence}
        </span>
        {CONFIDENCE_WHY[confidence]}
      </span>
    </span>
  );
}

/* ————— Timeline event glyph (ring + icon) ————— */

export function EventGlyph({
  type,
  color,
  size = 20,
}: {
  type: EventType;
  color: string;
  size?: number;
}) {
  return (
    <span
      className="z-[1] grid place-items-center rounded-full bg-surface font-bold"
      style={{
        width: size,
        height: size,
        border: `2px solid ${color}`,
        color,
        fontSize: size <= 16 ? 10 : 11,
      }}
      aria-hidden="true"
    >
      {eventIcon(type)}
    </span>
  );
}
