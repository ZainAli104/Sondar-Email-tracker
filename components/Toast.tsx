"use client";

/*
 * Minimal one-shot toast.
 *
 * Deliberately not a toast *system* — there's no queue, provider or imperative
 * `toast()` API, because the only thing that needs to announce itself right now
 * is the auth redirect, and that message is already carried in the URL. Render
 * <Toast> with a message and it slides in, then dismisses itself.
 *
 * The message is server-rendered into the markup rather than pushed from a
 * client store, so it's visible before hydration and readable by a screen
 * reader as soon as the page lands.
 */

import { useEffect, useState } from "react";

export type ToastTone = "warn" | "info";

const TONE: Record<ToastTone, { border: string; dot: string }> = {
  warn: { border: "var(--possible)", dot: "var(--possible)" },
  info: { border: "var(--teal)", dot: "var(--teal)" },
};

export default function Toast({
  message,
  tone = "info",
  duration = 6000,
}: {
  message: string;
  tone?: ToastTone;
  /** Auto-dismiss delay in ms. Pass 0 to keep it until dismissed. */
  duration?: number;
}) {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    if (!duration) return;
    const t = setTimeout(() => setOpen(false), duration);
    return () => clearTimeout(t);
  }, [duration]);

  if (!open) return null;

  const t = TONE[tone];

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 top-4 z-[100] animate-rise-in sm:inset-x-auto sm:right-6 sm:top-6 sm:w-[380px]"
    >
      <div
        className="flex items-start gap-3 rounded-[12px] border bg-paper/95 p-3.5 shadow-[0_8px_24px_rgba(17,19,24,.12)] backdrop-blur-xl"
        style={{ borderColor: t.border }}
      >
        <span
          className="mt-[6px] size-[7px] shrink-0 rounded-full"
          style={{ background: t.dot }}
        />
        <p className="flex-1 text-[13.5px] font-medium leading-relaxed text-ink">
          {message}
        </p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Dismiss"
          className="-m-1 cursor-pointer p-1 text-ink-faint transition-colors hover:text-ink"
        >
          <svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true">
            <path
              d="M2 2l10 10M12 2L2 12"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
