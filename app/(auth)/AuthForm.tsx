"use client";

/*
 * Shared login / signup form.
 *
 * Split-panel layout: the form on warm paper, and a dark instrument panel
 * restating the product's honesty promise — the same ink-panel treatment the
 * SelfHost section uses, so auth doesn't feel bolted on.
 */

import Link from "next/link";
import { useActionState } from "react";
import { Wordmark } from "@/components/ui";
import type { AuthState } from "./actions";

const INITIAL: AuthState = { error: null, notice: null };

interface Props {
  mode: "login" | "signup";
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
  /**
   * Post-login destination, resolved server-side by the page. Passed as a prop
   * rather than read via useSearchParams so the form is server-rendered — a
   * client-only hook would leave the markup empty until JS hydrates.
   */
  next?: string;
}

const COPY = {
  login: {
    title: "Sign in",
    blurb: "Pick up where your signals left off.",
    cta: "Sign in",
    pending: "Signing in…",
    footer: "New to Sondar?",
    footerLink: "/signup",
    footerCta: "Create an account",
  },
  signup: {
    title: "Create account",
    blurb: "Start tracking opens you can actually trust.",
    cta: "Create account",
    pending: "Creating account…",
    footer: "Already have an account?",
    footerLink: "/login",
    footerCta: "Sign in",
  },
} as const;

const PROMISES = [
  { k: "high", label: "High confidence", body: "A real client fetched the pixel, or a human clicked a link." },
  { k: "possible", label: "Possibly opened", body: "A privacy proxy prefetched it. We won't pretend to know." },
  { k: "none", label: "No signal yet", body: "An honest blank beats a fabricated open." },
] as const;

const DOT: Record<string, string> = {
  high: "var(--open)",
  possible: "var(--possible)",
  none: "var(--ink-faint)",
};

export default function AuthForm({ mode, action, next = "/dashboard" }: Props) {
  const [state, formAction, pending] = useActionState(action, INITIAL);
  const c = COPY[mode];

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[1fr_460px]">
      {/* ————— Form side ————— */}
      <div className="flex flex-col px-6 py-8 sm:px-10">
        <Link href="/" className="inline-flex w-fit">
          <Wordmark />
        </Link>

        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12">
          <h1 className="text-[30px] font-extrabold tracking-[-0.025em] text-ink">
            {c.title}
          </h1>
          <p className="mt-1.5 text-[14.5px] text-ink-muted">{c.blurb}</p>

          <form action={formAction} className="mt-8 flex flex-col gap-4">
            <input type="hidden" name="next" value={next} />

            <label className="flex flex-col gap-1.5">
              <span className="text-[12.5px] font-semibold text-ink">
                Email
              </span>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@company.com"
                className="rounded-[10px] border border-hairline bg-surface px-3.5 py-2.5 font-mono text-[13.5px] text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-teal"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="flex items-baseline justify-between text-[12.5px] font-semibold text-ink">
                Password
                {mode === "signup" && (
                  <span className="font-normal text-ink-faint">
                    8+ characters
                  </span>
                )}
              </span>
              <input
                name="password"
                type="password"
                required
                minLength={mode === "signup" ? 8 : undefined}
                autoComplete={
                  mode === "signup" ? "new-password" : "current-password"
                }
                placeholder="••••••••"
                className="rounded-[10px] border border-hairline bg-surface px-3.5 py-2.5 font-mono text-[13.5px] text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-teal"
              />
            </label>

            {state.error && (
              <p
                role="alert"
                className="rounded-[10px] border px-3.5 py-2.5 text-[13px] font-medium"
                style={{
                  borderColor: "#f0c9c9",
                  background: "#fdf2f2",
                  color: "#a83232",
                }}
              >
                {state.error}
              </p>
            )}

            {state.notice && (
              <p
                role="status"
                className="rounded-[10px] border border-teal/25 bg-teal-wash px-3.5 py-2.5 text-[13px] font-medium text-teal-deep"
              >
                {state.notice}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="mt-1 cursor-pointer rounded-[10px] bg-teal px-4 py-2.5 text-[14px] font-semibold text-white shadow-[0_1px_2px_rgba(13,115,119,.35)] transition-colors hover:bg-teal-deep disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? c.pending : c.cta}
            </button>
          </form>

          <p className="mt-6 text-[13.5px] text-ink-muted">
            {c.footer}{" "}
            <Link href={c.footerLink} className="font-semibold text-teal">
              {c.footerCta}
            </Link>
          </p>
        </div>

        <p className="font-mono text-[11.5px] text-ink-faint">
          Self-hosted · AGPL · your data stays on your server
        </p>
      </div>

      {/* ————— Instrument panel side ————— */}
      <aside className="hidden flex-col justify-center gap-7 bg-ink-panel px-10 lg:flex">
        <div>
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white/40">
            The honesty layer
          </div>
          <h2 className="mt-3 text-[23px] font-extrabold leading-snug tracking-[-0.02em] text-white">
            Most trackers report every proxy prefetch as a read.
            <span className="text-white/50"> We grade it instead.</span>
          </h2>
        </div>

        <div className="flex flex-col gap-3">
          {PROMISES.map((p) => (
            <div
              key={p.k}
              className="rounded-[12px] border border-white/10 bg-white/[0.04] p-3.5"
            >
              <div className="flex items-center gap-2">
                <span
                  className="size-[7px] rounded-full"
                  style={{ background: DOT[p.k] }}
                />
                <span className="text-[13.5px] font-semibold text-white">
                  {p.label}
                </span>
              </div>
              <p className="mt-1 pl-[15px] text-[12.5px] leading-relaxed text-white/55">
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
