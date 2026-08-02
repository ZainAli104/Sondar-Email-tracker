import { analyticsData } from "@/lib/queries";
import SampleDataNotice from "@/components/dashboard/SampleDataNotice";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const { live, stats, bars, spark, bestTime, empty } = await analyticsData();

  return (
    <div className="animate-[sdrIn_.3s_ease_both]">
      <div className="mb-[22px]">
        <h2 className="mb-1 text-[24px] font-extrabold tracking-[-0.02em]">
          Analytics
        </h2>
        <p className="text-[14px] text-ink-muted">
          Confirmed signals only — proxy loads and self-opens are filtered out.
        </p>
      </div>

      {!live && <SampleDataNotice />}

      {live && empty && (
        <div className="mb-5 rounded-[10px] border border-hairline bg-surface px-3.5 py-2.5 text-[13px] text-ink-muted">
          No opens or clicks recorded yet — every figure below is a real zero,
          not a placeholder.
        </div>
      )}

      {/* stat cards */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-[14px] border border-hairline-soft bg-surface p-4"
          >
            <div className="mb-2 text-[12px] font-semibold text-ink-muted">
              {s.label}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-[27px] font-extrabold tracking-[-0.02em] text-ink">
                {s.val}
              </span>
            </div>
            <div className="mt-1 font-mono text-[11px] text-ink-faint">
              {s.sub}
            </div>
          </div>
        ))}
      </div>

      {/* charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
        {/* bar chart */}
        <div className="rounded-[16px] border border-hairline-soft bg-surface p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <div className="text-[15px] font-bold text-ink">
                Best send times
              </div>
              <div className="mt-0.5 text-[12.5px] text-ink-muted">
                Open &amp; click rate by hour sent
              </div>
            </div>
            <div className="flex gap-3.5 text-[11.5px] font-semibold">
              <span className="flex items-center gap-1.5 text-ink-muted">
                <span className="size-2.5 rounded-[2px] bg-open" />
                Open
              </span>
              <span className="flex items-center gap-1.5 text-ink-muted">
                <span className="size-2.5 rounded-[2px] bg-click" />
                Click
              </span>
            </div>
          </div>
          <div className="flex h-[172px] items-end gap-3.5 pt-2">
            {bars.map((b) => (
              <div
                key={b.h}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                title={`${b.h} — ${b.open}% open · ${b.click}% click`}
              >
                <div className="flex h-full w-full items-end justify-center gap-[3px]">
                  <div
                    className="w-[11px] rounded-t-[3px] bg-open opacity-90"
                    style={{ height: b.openH }}
                  />
                  <div
                    className="w-[11px] rounded-t-[3px] bg-click opacity-85"
                    style={{ height: b.clickH }}
                  />
                </div>
                <span className="font-mono text-[11px] text-ink-faint">
                  {b.h}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* sparkline */}
        <div className="flex flex-col rounded-[16px] border border-hairline-soft bg-surface p-5">
          <div className="text-[15px] font-bold text-ink">Open-rate trend</div>
          <div className="mb-3.5 mt-0.5 text-[12.5px] text-ink-muted">
            Last 14 days
          </div>
          <svg
            viewBox="0 0 100 44"
            preserveAspectRatio="none"
            className="h-[110px] w-full overflow-visible"
          >
            <defs>
              <linearGradient id="sparkg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#0D7377" stopOpacity="0.22" />
                <stop offset="1" stopColor="#0D7377" stopOpacity="0" />
              </linearGradient>
            </defs>
            {spark.pts ? (
              <>
                <polygon
                  points={spark.area}
                  fill="url(#sparkg)"
                  transform="scale(1,0.44)"
                />
                <polyline
                  points={spark.pts}
                  fill="none"
                  stroke="#0D7377"
                  strokeWidth="1.6"
                  vectorEffect="non-scaling-stroke"
                  transform="scale(1,0.44)"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            ) : (
              <text
                x="50"
                y="24"
                textAnchor="middle"
                className="fill-ink-faint text-[6px]"
              >
                Not enough data yet
              </text>
            )}
          </svg>
          <div className="mt-auto border-t border-hairline-soft pt-4">
            <div className="mb-1 text-[12px] font-semibold text-ink-muted">
              Peak engagement window
            </div>
            <div className="font-mono text-[17px] font-semibold text-teal">
              {bestTime}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
