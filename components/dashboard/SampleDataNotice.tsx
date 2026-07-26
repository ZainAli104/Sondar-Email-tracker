/*
 * Shown when the dashboard is rendering mock fixtures rather than live rows.
 *
 * The product's whole pitch is not overstating what it knows, so unreal data
 * has to announce itself — otherwise a demo inbox reads as real tracking.
 */

export default function SampleDataNotice() {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[10px] border border-possible/25 bg-possible-wash px-3.5 py-2.5">
      <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-possible-text">
        sample data
      </span>
      <span className="text-[13px] text-possible-text">
        Not your tracking data — sign in and send a tracked email to see real signals.
      </span>
    </div>
  );
}
