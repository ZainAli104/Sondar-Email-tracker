"use client";

/**
 * "just now" / "40s ago" / "3m ago", ticking on its own.
 *
 * The activity feed's fixtures carry pre-baked relative strings while live rows
 * carry ISO timestamps, so anything that isn't parseable as a date is passed
 * through verbatim. Formatting happens client-side for the same reason as
 * <ClientTime>: the server's clock and locale aren't the reader's.
 *
 * The clock is an external system, so it's read through useSyncExternalStore
 * rather than a setState-in-effect loop. One shared interval drives every
 * mounted instance — a feed of 50 rows shouldn't mean 50 timers.
 */

import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
// Snapshot must be referentially stable between ticks or the store re-renders
// on every read.
let nowSnapshot = 0;

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  if (!timer) {
    nowSnapshot = Date.now();
    timer = setInterval(() => {
      nowSnapshot = Date.now();
      listeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

function getSnapshot(): number {
  if (nowSnapshot === 0) nowSnapshot = Date.now();
  return nowSnapshot;
}

/** On the server there is no live clock; anchor to the timestamp itself. */
function getServerSnapshot(): number {
  return 0;
}

export function relativeLabel(iso: string, now: number): string {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return iso; // already a human string (fixture rows)

  // now === 0 is the server/first-paint pass: render the zero-elapsed label so
  // the markup is deterministic, then let the first tick correct it.
  const ref = now === 0 ? t : now;
  const s = Math.max(0, Math.round((ref - t) / 1000));
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export function RelativeTime({
  iso,
  className,
}: {
  iso: string;
  className?: string;
}) {
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <span className={className} suppressHydrationWarning>
      {relativeLabel(iso, now)}
    </span>
  );
}
