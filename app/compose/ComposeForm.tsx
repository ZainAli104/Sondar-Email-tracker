"use client";

/*
 * Compose → generate → paste-into-Gmail flow.
 *
 * The copy button writes BOTH text/html and text/plain to the clipboard. That
 * matters: Gmail's compose box reads the text/html flavour, so the recipient
 * sees a formatted message with an invisible pixel — pasting the raw source
 * would just show markup. The raw source stays available behind a toggle for
 * anyone pasting into a template or an ESP.
 */

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { generateTracked, type ComposeResult } from "./actions";

const INITIAL: ComposeResult = { error: null };

export default function ComposeForm() {
  const [state, formAction, pending] = useActionState(generateTracked, INITIAL);

  return (
    <div className="animate-[sdrIn_.3s_ease_both]">
      <div className="mb-[22px]">
        <h2 className="mb-1 text-[24px] font-extrabold tracking-[-0.02em]">
          Track a new email
        </h2>
        <p className="text-[14px] text-ink-muted">
          Write it here, copy the tracked version, paste into Gmail. Sondar never
          sends mail on your behalf — you stay in your own outbox.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <form
          action={formAction}
          className="flex flex-col gap-4 rounded-[14px] border border-hairline bg-surface p-5"
        >
          <Field label="Recipients" hint="one per line, or comma-separated">
            <textarea
              name="recipients"
              rows={2}
              required
              placeholder={"dana@acme.co\nSam Rivera <sam@acme.co>"}
              className="resize-y rounded-[10px] border border-hairline bg-surface-2 px-3.5 py-2.5 font-mono text-[13px] text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-teal"
            />
          </Field>

          <Field label="Subject">
            <input
              name="subject"
              required
              placeholder="Following up on the proposal"
              className="rounded-[10px] border border-hairline bg-surface-2 px-3.5 py-2.5 text-[14px] text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-teal"
            />
          </Field>

          <Field label="Message" hint="links become trackable automatically">
            <textarea
              name="message"
              rows={9}
              required
              placeholder={
                "Hi Dana,\n\nSharing the deck here: https://acme.co/deck\n\nBest,\nZain"
              }
              className="resize-y rounded-[10px] border border-hairline bg-surface-2 px-3.5 py-2.5 text-[14px] leading-relaxed text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-teal"
            />
          </Field>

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

          <button
            type="submit"
            disabled={pending}
            className="cursor-pointer rounded-[10px] bg-teal px-4 py-2.5 text-[14px] font-semibold text-white shadow-[0_1px_2px_rgba(13,115,119,.35)] transition-colors hover:bg-teal-deep disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Generating…" : "Generate tracked email →"}
          </button>
        </form>

        <div className="flex flex-col gap-4">
          {state.outputs?.length ? (
            <>
              {state.outputs.map((o) => (
                <TrackedOutput
                  key={o.address}
                  name={o.name}
                  address={o.address}
                  html={o.html}
                />
              ))}
              <Link
                href={
                  state.emailId
                    ? `/dashboard/emails/${state.emailId}`
                    : "/dashboard"
                }
                className="rounded-[10px] border border-hairline bg-surface px-4 py-2.5 text-center text-[13.5px] font-semibold text-ink transition-colors hover:border-teal hover:text-teal"
              >
                View it in the dashboard →
              </Link>
            </>
          ) : (
            <HowItWorks />
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="flex items-baseline justify-between text-[12.5px] font-semibold text-ink">
        {label}
        {hint && <span className="font-normal text-ink-faint">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

function TrackedOutput({
  name,
  address,
  html,
}: {
  name: string;
  address: string;
  html: string;
}) {
  const [copied, setCopied] = useState(false);
  const [showSource, setShowSource] = useState(false);
  const [fallback, setFallback] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  async function copy() {
    // Gmail reads the text/html flavour, which is what preserves the pixel
    // as an actual <img> rather than visible markup.
    try {
      const item = new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([html], { type: "text/plain" }),
      });
      await navigator.clipboard.write([item]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
      return;
    } catch {
      // Safari/Firefox may reject ClipboardItem, or the page isn't secure.
    }

    // Fallback: select the rendered preview so ⌘C copies rich HTML.
    const node = previewRef.current;
    if (node) {
      const range = document.createRange();
      range.selectNodeContents(node);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
        return;
      } catch {
        setFallback(true);
      }
    } else {
      setFallback(true);
    }
  }

  return (
    <div className="rounded-[14px] border border-hairline bg-surface p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-[14px] font-semibold text-ink">{name}</span>
        <span className="font-mono text-[12px] text-ink-faint">{address}</span>
        <span className="ml-auto rounded-[20px] bg-teal-wash px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] text-teal">
          tracked
        </span>
      </div>

      {/* Rendered preview — also the selection target for the copy fallback. */}
      <div
        ref={previewRef}
        className="max-h-[220px] overflow-auto rounded-[10px] border border-hairline-soft bg-surface-2 p-3.5 text-[13.5px] leading-relaxed text-ink"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={copy}
          className="cursor-pointer rounded-[9px] bg-ink px-3.5 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          {copied ? "✓ Copied — paste into Gmail" : "Copy for Gmail"}
        </button>
        <button
          type="button"
          onClick={() => setShowSource((v) => !v)}
          className="cursor-pointer rounded-[9px] border border-hairline px-3.5 py-2 text-[13px] font-semibold text-ink-muted transition-colors hover:border-teal hover:text-teal"
        >
          {showSource ? "Hide source" : "View HTML source"}
        </button>
      </div>

      {fallback && (
        <p className="mt-2 text-[12.5px] text-possible-text">
          Your browser blocked clipboard access — the preview above is selected,
          press ⌘/Ctrl+C to copy it.
        </p>
      )}

      {showSource && (
        <pre className="mt-3 max-h-[200px] overflow-auto rounded-[10px] bg-ink-panel p-3.5 font-mono text-[11.5px] leading-relaxed text-white/80">
          {html}
        </pre>
      )}
    </div>
  );
}

function HowItWorks() {
  const steps = [
    {
      n: "1",
      t: "Write and generate",
      b: "We mint a unique pixel per recipient and rewrite every link to route through your server.",
    },
    {
      n: "2",
      t: "Copy for Gmail",
      b: "Copies as rich HTML, so Gmail pastes a normal-looking email — the pixel stays invisible.",
    },
    {
      n: "3",
      t: "Send it yourself",
      b: "Sondar never touches your outbox or your credentials. You hit send in Gmail.",
    },
    {
      n: "4",
      t: "Watch honest signals",
      b: "Opens arrive graded. Gmail's proxy prefetch shows as “possible”, never a confirmed read.",
    },
  ];

  return (
    <div className="rounded-[14px] border border-hairline bg-surface p-5">
      <div className="mb-4 font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-faint">
        how this works
      </div>
      <div className="flex flex-col gap-4">
        {steps.map((s) => (
          <div key={s.n} className="flex gap-3">
            <span className="grid size-[22px] shrink-0 place-items-center rounded-full border-2 border-teal/30 font-mono text-[11px] font-bold text-teal">
              {s.n}
            </span>
            <div>
              <div className="text-[13.5px] font-semibold text-ink">{s.t}</div>
              <p className="mt-0.5 text-[13px] leading-relaxed text-ink-muted">
                {s.b}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
