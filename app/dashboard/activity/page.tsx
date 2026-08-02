import { isLive, listFeed } from "@/lib/queries";
import SampleDataNotice from "@/components/dashboard/SampleDataNotice";
import ActivityFeed from "./ActivityFeed";

// The feed is the one page where a cached render is actively wrong.
export const dynamic = "force-dynamic";

export default async function ActivityPage() {
  const [feed, live] = await Promise.all([listFeed(), isLive()]);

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

      {!live && <SampleDataNotice />}

      <ActivityFeed initial={feed} live={live} />
    </div>
  );
}
