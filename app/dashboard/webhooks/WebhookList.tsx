"use client";

/*
 * Endpoint list + add form.
 *
 * Every control here calls a real server action. In sample mode (signed out /
 * no keys) the toggles stay interactive so the page still demos, but nothing is
 * persisted and the banner above says so — the alternative, silently dropping
 * writes that look like they worked, is exactly the dishonesty this product is
 * pitched against.
 */

import { useActionState, useState, useTransition } from "react";
import { WEBHOOK_KINDS, webhookIcon, type Webhook } from "@/lib/data";
import {
  createWebhook,
  deleteWebhook,
  setWebhookEnabled,
  testFireWebhook,
  type ActionResult,
} from "./actions";

const IDLE: ActionResult = { error: null };

/** Copy of `map` without `key` — used to clear a single row's transient state. */
function omit<T>(map: Record<string, T>, key: string): Record<string, T> {
  if (!(key in map)) return map;
  const next = { ...map };
  delete next[key];
  return next;
}

/** Transient per-row result of a test-fire. */
interface FireState {
  ok: boolean;
  detail: string;
}

export default function WebhookList({
  initial,
  live,
}: {
  initial: Webhook[];
  live: boolean;
}) {
  /*
   * In live mode `initial` is the source of truth and re-arrives on every
   * revalidatePath, so it must NOT be snapshotted into state — doing that is
   * what made a freshly-created endpoint fail to appear. Local state is only
   * an overlay of changes that haven't round-tripped yet, keyed by row id and
   * dropped as soon as the server agrees.
   *
   * Sample mode has no server to agree with, so it keeps the whole list
   * locally and the overlay carries every edit.
   */
  const [pendingOn, setPendingOn] = useState<Record<string, boolean>>({});
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const [sampleHooks, setSampleHooks] = useState(initial);
  const [fired, setFired] = useState<Record<string, FireState>>({});
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [rowError, setRowError] = useState<Record<string, string>>({});
  const [showAdd, setShowAdd] = useState(false);
  const [, startTransition] = useTransition();

  const hooks = (live ? initial : sampleHooks)
    .filter((h) => !removed.has(h.id))
    .map((h) => (h.id in pendingOn ? { ...h, on: pendingOn[h.id] } : h));

  const [addState, addAction, adding] = useActionState(
    async (prev: ActionResult, fd: FormData) => {
      const res = await createWebhook(prev, fd);
      if (res.ok) setShowAdd(false);
      return res;
    },
    IDLE,
  );

  const toggle = (w: Webhook) => {
    const next = !w.on;
    if (!live) {
      setSampleHooks((hs) =>
        hs.map((h) => (h.id === w.id ? { ...h, on: next } : h)),
      );
      return;
    }

    // Optimistic — the switch should feel instant; we roll back on failure.
    setPendingOn((p) => ({ ...p, [w.id]: next }));

    startTransition(async () => {
      const res = await setWebhookEnabled(w.id, next);
      if (res.error) {
        setPendingOn((p) => omit(p, w.id));
        setRowError((e) => ({ ...e, [w.id]: res.error! }));
      } else {
        // The revalidated list now carries this value; drop the overlay.
        setPendingOn((p) => omit(p, w.id));
        setRowError((e) => omit(e, w.id));
      }
    });
  };

  const remove = (w: Webhook) => {
    if (!live) {
      setSampleHooks((hs) => hs.filter((h) => h.id !== w.id));
      return;
    }
    startTransition(async () => {
      setBusy((b) => ({ ...b, [w.id]: true }));
      const res = await deleteWebhook(w.id);
      setBusy((b) => omit(b, w.id));
      if (res.error) {
        setRowError((e) => ({ ...e, [w.id]: res.error! }));
      } else {
        setRemoved((s) => new Set(s).add(w.id));
      }
    });
  };

  const testFire = (w: Webhook) => {
    if (!live) {
      setFired((f) => ({
        ...f,
        [w.id]: { ok: true, detail: "sample — nothing sent" },
      }));
      setTimeout(() => setFired((f) => omit(f, w.id)), 2600);
      return;
    }

    startTransition(async () => {
      setBusy((b) => ({ ...b, [w.id]: true }));
      const res = await testFireWebhook(w.id);
      setBusy((b) => ({ ...b, [w.id]: false }));
      setFired((f) => ({
        ...f,
        [w.id]: {
          ok: Boolean(res.ok),
          detail: res.detail ?? res.error ?? "no response",
        },
      }));
      setTimeout(() => setFired((f) => omit(f, w.id)), 5000);
    });
  };

  return (
    <>
      <div className="mb-3 flex items-center justify-between">
        <div className="text-[13px] text-ink-muted">
          {hooks.length} endpoint{hooks.length === 1 ? "" : "s"} ·{" "}
          {hooks.filter((h) => h.on).length} enabled
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="cursor-pointer rounded-[9px] bg-teal px-[15px] py-2 text-[13.5px] font-semibold text-white shadow-[0_1px_2px_rgba(13,115,119,.35)] transition-colors hover:bg-teal-deep"
        >
          {showAdd ? "Cancel" : "Add endpoint"}
        </button>
      </div>

      {showAdd && (
        <form
          action={addAction}
          // Remount on each rejected attempt so the echoed-back defaults take
          // effect; uncontrolled inputs ignore a changed defaultValue alone.
          key={addState.error ?? "fresh"}
          className="mb-4 rounded-[14px] border border-hairline bg-surface p-4"
        >
          <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-ink-muted">
                Name
              </span>
              <input
                name="name"
                required
                defaultValue={addState.values?.name ?? ""}
                placeholder="Slack — #sales-signals"
                className="rounded-[9px] border border-hairline bg-white px-3 py-2 text-[13.5px] text-ink outline-none focus:border-teal"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-ink-muted">
                Kind
              </span>
              <select
                name="kind"
                defaultValue={addState.values?.kind ?? "Slack"}
                className="cursor-pointer rounded-[9px] border border-hairline bg-white px-3 py-2 text-[13.5px] text-ink outline-none focus:border-teal"
              >
                {WEBHOOK_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="mt-3 flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-ink-muted">
              Endpoint URL
            </span>
            <input
              name="url"
              required
              type="url"
              defaultValue={addState.values?.url ?? ""}
              placeholder="https://hooks.slack.com/services/…"
              className="rounded-[9px] border border-hairline bg-white px-3 py-2 font-mono text-[12.5px] text-ink outline-none focus:border-teal"
            />
          </label>

          <label className="mt-3 flex cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              name="allowPrivate"
              defaultChecked={addState.values?.allowPrivate ?? false}
              className="mt-0.5 size-3.5 cursor-pointer accent-teal"
            />
            <span className="text-[12.5px] leading-relaxed text-ink-muted">
              This endpoint is on my own network{" "}
              <span className="text-ink-faint">
                (localhost, 10.x, 192.168.x, *.local — normal for a self-hosted
                n8n)
              </span>
            </span>
          </label>

          {addState.error && (
            <p className="mt-3 text-[13px] text-possible-text">
              {addState.error}
            </p>
          )}

          <button
            type="submit"
            disabled={adding}
            className="mt-3.5 cursor-pointer rounded-[9px] bg-ink px-4 py-2 text-[13.5px] font-semibold text-white transition-opacity disabled:opacity-60"
          >
            {adding ? "Saving…" : "Save endpoint"}
          </button>
        </form>
      )}

      {hooks.length === 0 ? (
        <div className="rounded-[14px] border border-dashed border-hairline bg-surface px-6 py-14 text-center">
          <div className="mx-auto mb-3 grid size-10 place-items-center rounded-full border-2 border-teal/30 font-mono text-[15px] text-teal">
            ⇄
          </div>
          <h3 className="text-[16px] font-bold text-ink">No endpoints yet</h3>
          <p className="mx-auto mt-1.5 max-w-[400px] text-[13.5px] leading-relaxed text-ink-muted">
            Add a Slack, Discord, n8n, or plain HTTP endpoint and Sondar will
            POST to it the instant a tracked email is opened or clicked.
          </p>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="mt-5 cursor-pointer rounded-[9px] bg-teal px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-teal-deep"
          >
            Add your first endpoint →
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2.75">
          {hooks.map((w) => {
            const fire = fired[w.id];
            const err = rowError[w.id];
            return (
              <div
                key={w.id}
                className="rounded-[14px] border border-hairline-soft bg-surface p-4"
              >
                <div className="flex items-center gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-[#F4F3EE] text-[18px]">
                    {w.icon || webhookIcon(w.kind)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[14.5px] font-semibold text-ink">
                      {w.name}
                    </div>
                    <div className="truncate font-mono text-[11.5px] text-ink-faint">
                      {w.url}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => testFire(w)}
                    disabled={busy[w.id]}
                    className="shrink-0 cursor-pointer rounded-[8px] border border-hairline bg-surface px-3 py-1.5 text-[12.5px] font-semibold text-teal transition-colors hover:border-teal hover:bg-[#F7FBFA] disabled:opacity-50"
                  >
                    {busy[w.id]
                      ? "Firing…"
                      : fire
                        ? fire.ok
                          ? "✓ Fired"
                          : "✕ Failed"
                        : "Test-fire"}
                  </button>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={w.on}
                    aria-label={`Toggle ${w.name}`}
                    onClick={() => toggle(w)}
                    className="relative h-[23px] w-10 shrink-0 cursor-pointer rounded-[20px] transition-colors"
                    style={{ background: w.on ? "#0D7377" : "#D9D6CF" }}
                  >
                    <span
                      className="absolute top-[2.5px] size-[18px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,.2)] transition-all"
                      style={{ left: w.on ? "19px" : "2.5px" }}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => remove(w)}
                    disabled={busy[w.id]}
                    aria-label={`Delete ${w.name}`}
                    title="Delete endpoint"
                    className="shrink-0 cursor-pointer rounded-[8px] border border-transparent px-2 py-1.5 text-[14px] text-ink-faint transition-colors hover:border-hairline hover:text-possible-text disabled:opacity-50"
                  >
                    ✕
                  </button>
                </div>

                {(fire || err) && (
                  <div
                    className="mt-2.5 font-mono text-[11.5px]"
                    style={{
                      color: err || (fire && !fire.ok) ? "#b45309" : "#15803d",
                    }}
                  >
                    {err ?? fire?.detail}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
