"use client";

/*
 * The live feed itself.
 *
 * Live mode polls the server action on an interval and highlights rows that
 * weren't in the previous response, so a genuinely new open visibly lands.
 * Sample mode keeps the old rotating-fixture behaviour, which is what the
 * landing page's marketing scene shows — but it is labelled as sample data.
 *
 * Under prefers-reduced-motion useLiveTick() holds at 0; we also stop polling,
 * so the page becomes a static snapshot rather than a moving target.
 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { feedDot, type FeedSeed } from "@/lib/data";
import { useLiveTick } from "@/lib/hooks";
import { RelativeTime } from "@/components/RelativeTime";
import { fetchFeed } from "./actions";

const POLL_MS = 5000;

export default function ActivityFeed({
  initial,
  live,
}: {
  initial: FeedSeed[];
  live: boolean;
}) {
  const [items, setItems] = useState(initial);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const [stalled, setStalled] = useState(false);
  const seen = useRef(new Set(initial.map((f) => f.id)));

  // Sample mode: rotate the fixtures so the feed still *looks* alive.
  const tick = useLiveTick();

  useEffect(() => {
    if (!live) return;

    // Respect the same motion preference the tick hook honours.
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let cancelled = false;

    const poll = async () => {
      try {
        const next = await fetchFeed();
        if (cancelled) return;
        const added = next.filter((f) => !seen.current.has(f.id));
        next.forEach((f) => seen.current.add(f.id));
        setItems(next);
        setStalled(false);
        if (added.length) {
          const ids = new Set(added.map((f) => f.id));
          setFresh(ids);
          // Let the highlight fade after the entrance animation has played.
          setTimeout(() => {
            if (!cancelled) setFresh(new Set());
          }, 2400);
        }
      } catch {
        // A failed poll means we're showing a stale list, not an empty one.
        if (!cancelled) setStalled(true);
      }
    };

    const id = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [live]);

  const rendered = live
    ? items
    : items.length
      ? (() => {
          const rot = tick % items.length;
          return items.slice(rot).concat(items.slice(0, rot));
        })()
      : items;

  if (!rendered.length) {
    return (
      <div className="rounded-[14px] border border-dashed border-hairline bg-surface px-6 py-14 text-center">
        <div className="mx-auto mb-3 grid size-10 place-items-center rounded-full border-2 border-teal/30 font-mono text-[15px] text-teal">
          ◉
        </div>
        <h3 className="text-[16px] font-bold text-ink">Nothing yet</h3>
        <p className="mx-auto mt-1.5 max-w-[380px] text-[13.5px] leading-relaxed text-ink-muted">
          Opens and clicks appear here the moment they happen. Send a tracked
          email and leave this page open.
        </p>
        <Link
          href="/compose"
          className="mt-5 inline-block rounded-[9px] bg-teal px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-teal-deep"
        >
          Track an email →
        </Link>
      </div>
    );
  }

  return (
    <>
      {stalled && (
        <div className="mb-3 rounded-[10px] border border-possible/25 bg-possible-wash px-3.5 py-2.5 text-[13px] text-possible-text">
          Couldn&apos;t reach the server on the last refresh — showing the last
          list we got.
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {rendered.map((f, i) => {
          const isNew = live ? fresh.has(f.id) : i === 0;
          const row = (
            <>
              <span
                className="size-[9px] shrink-0 rounded-full"
                style={{
                  background: feedDot(f.type),
                  boxShadow: `0 0 0 4px ${feedDot(f.type)}22`,
                }}
              />
              <div className="min-w-0 flex-1">
                <div className="text-[14px] text-ink">
                  <strong className="font-semibold">{f.who}</strong>{" "}
                  <span className="text-ink-muted">{f.act}</span>{" "}
                  <strong className="font-semibold">{f.subj}</strong>
                </div>
              </div>
              <RelativeTime
                iso={f.ago}
                className="shrink-0 font-mono text-[11.5px] text-ink-faint"
              />
            </>
          );

          const cls =
            "flex items-center gap-3.5 rounded-[12px] border border-hairline-soft px-4 py-[13px] transition-colors";
          const style = {
            background: isNew ? "#F7FBFA" : "#fff",
            animation: isNew ? "sdrIn .4s ease both" : undefined,
          };

          return f.emailId ? (
            <Link
              key={f.id}
              href={`/dashboard/emails/${f.emailId}`}
              className={`${cls} hover:border-teal`}
              style={style}
            >
              {row}
            </Link>
          ) : (
            <div key={f.id} className={cls} style={style}>
              {row}
            </div>
          );
        })}
      </div>
    </>
  );
}
