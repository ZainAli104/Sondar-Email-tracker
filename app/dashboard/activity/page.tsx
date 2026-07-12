"use client";

import { feedDot, feedSeeds } from "@/lib/data";
import { useLiveTick } from "@/lib/hooks";

export default function ActivityPage() {
  const tick = useLiveTick();
  const rot = tick % feedSeeds.length;
  const items = feedSeeds.slice(rot).concat(feedSeeds.slice(0, rot));

  return (
    <div className="max-w-[660px] animate-[sdrIn_.3s_ease_both]">
      <div className="mb-[22px] flex items-center gap-3">
        <div>
          <h2 className="mb-1 text-[24px] font-extrabold tracking-[-0.02em]">
            Live activity
          </h2>
          <p className="text-[14px] text-ink-muted">
            Opens and clicks stream in as they happen.
          </p>
        </div>
        <span className="ml-auto inline-flex items-center gap-[7px] rounded-[20px] bg-possible-wash px-3 py-1.5 text-[12.5px] font-semibold text-possible-text">
          <span className="size-[7px] animate-[sdrBlink_1.4s_infinite] rounded-full bg-possible" />
          Streaming
        </span>
      </div>

      <div className="flex flex-col gap-2.5">
        {items.map((f, i) => (
          <div
            key={`${f.who}-${f.subj}-${i}`}
            className="flex items-center gap-3.5 rounded-[12px] border border-hairline-soft px-4 py-[13px]"
            style={{
              background: i === 0 ? "#F7FBFA" : "#fff",
              animation: i === 0 ? "sdrIn .4s ease both" : undefined,
            }}
          >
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
            <span className="shrink-0 font-mono text-[11.5px] text-ink-faint">
              {f.ago}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
