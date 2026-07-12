import Link from "next/link";

/**
 * "01 — THE PRODUCT": the real dashboard list + event timeline shown inside a
 * fake browser chrome. Static markup mirroring the HTML source exactly.
 */
export default function Product() {
  return (
    <section id="product" className="mx-auto max-w-[1240px] px-7 pb-10 pt-18">
      <div className="reveal mb-9 max-w-[680px]">
        <div className="mb-3.5 font-mono text-[12.5px] font-semibold tracking-[0.04em] text-teal">
          01 — THE PRODUCT
        </div>
        <h2 className="mb-4 text-[40px] font-extrabold leading-[1.08] tracking-[-0.03em] max-md:text-[30px]">
          Not a chart of guesses.
          <br />
          The actual signal, per email.
        </h2>
        <p className="text-[17px] leading-[1.55] text-ink-muted">
          Every tracked message gets a live status pipeline, a full event
          timeline, and a per-recipient breakdown for group sends. This is the
          real dashboard —{" "}
          <Link
            href="/dashboard"
            className="font-semibold [border-bottom:1px_solid_#0D737766]"
          >
            open it and click around ↗
          </Link>
          .
        </p>
      </div>

      <div className="reveal overflow-hidden rounded-[18px] border border-hairline bg-surface shadow-[0_1px_2px_rgba(22,24,29,.05),0_40px_80px_-40px_rgba(22,24,29,.28)]">
        {/* browser chrome */}
        <div className="flex items-center gap-2 border-b border-hairline-soft bg-surface-2 px-4 py-[13px]">
          <span className="size-[11px] rounded-full bg-[#E0DED8]" />
          <span className="size-[11px] rounded-full bg-[#E0DED8]" />
          <span className="size-[11px] rounded-full bg-[#E0DED8]" />
          <span className="ml-3 font-mono text-xs text-ink-faint">
            sondar.local/tracked
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1.6fr_1fr]">
          {/* tracked list */}
          <div className="border-hairline-soft p-[22px] md:border-r">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="text-[15px] font-bold">Tracked emails</span>
              <span className="font-mono text-[11px] text-ink-faint">
                · real-time
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <DemoRow
                pipeline={["#0D7377", "#0D7377", "#16A34A", "#3B5BDB"]}
                subject="Q3 partnership proposal"
                meta="dana@meridian.co · 14:28"
                status={{ label: "Clicked", bg: "#EAEDFA", color: "#2f43a8", dot: "#3B5BDB" }}
              />
              <DemoRow
                pipeline={["#0D7377", "#0D7377", "#D97706", "#E7E5E0"]}
                subject="Invoice #2041 — March retainer"
                meta="priya@northloop.io · 11:02"
                status={{ label: "Possible", bg: "#FBF1E3", color: "#b45309", dot: "#D97706" }}
              />
              <DemoRow
                pipeline={["#0D7377", "#0D7377", "#16A34A", "#E7E5E0"]}
                subject="Design review — v2 handoff"
                meta="3 recipients · 09:47"
                status={{ label: "Opened", bg: "#EAF6EE", color: "#15803d", dot: "#16A34A" }}
              />
              <DemoRow
                pipeline={["#0D7377", "#0D7377", "#E7E5E0", "#E7E5E0"]}
                subject="Re: Contract redlines (legal)"
                meta="h.voss@brandt-legal.de · 08:15"
                status={{ label: "Delivered", bg: "#F1F0EB", color: "#5C6470", dot: "#5C6470" }}
                dim
              />
            </div>
          </div>

          {/* event timeline */}
          <div className="bg-surface-2 p-[22px]">
            <div className="mb-3.5 text-[11px] font-bold uppercase tracking-[0.05em] text-ink-faint">
              Event timeline
            </div>
            <div className="flex flex-col">
              <DemoTimeline
                time="14:28:11"
                ring="#0D7377"
                title="Sent from Gmail"
                connector
              />
              <DemoTimeline
                time="14:32:07"
                ring="#16A34A"
                title="Opened"
                conf="HIGH"
                sub="Gmail · macOS · Chrome"
                connector
              />
              <DemoTimeline
                time="14:35:02"
                ring="#3B5BDB"
                title="Clicked link"
                conf="HIGH"
                sub="meridian.co/deck → 302"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DemoRow({
  pipeline,
  subject,
  meta,
  status,
  dim = false,
}: {
  pipeline: string[];
  subject: string;
  meta: string;
  status: { label: string; bg: string; color: string; dot: string };
  dim?: boolean;
}) {
  return (
    <div
      className="grid grid-cols-[20px_1fr_auto] items-center gap-3 rounded-[11px] border border-hairline-soft px-3.5 py-3"
      style={dim ? { opacity: 0.72 } : undefined}
    >
      <div className="flex flex-col gap-0.5">
        {pipeline.map((c, i) => (
          <span
            key={i}
            className="h-[3px] rounded-[2px]"
            style={{ background: c }}
          />
        ))}
      </div>
      <div>
        <div className="text-[13.5px] font-semibold">{subject}</div>
        <div className="font-mono text-[11px] text-ink-faint">{meta}</div>
      </div>
      <span
        className="inline-flex items-center gap-1.5 rounded-[20px] px-2.5 py-1 text-[11.5px] font-semibold"
        style={{ background: status.bg, color: status.color }}
      >
        <span className="size-1.5 rounded-full" style={{ background: status.dot }} />
        {status.label}
      </span>
    </div>
  );
}

function DemoTimeline({
  time,
  ring,
  title,
  conf,
  sub,
  connector = false,
}: {
  time: string;
  ring: string;
  title: string;
  conf?: string;
  sub?: string;
  connector?: boolean;
}) {
  return (
    <div className="grid grid-cols-[16px_1fr] gap-3 pb-4">
      <div className="flex flex-col items-center">
        <span
          className="size-4 rounded-full bg-surface"
          style={{ border: `2px solid ${ring}` }}
        />
        {connector && (
          <span className="mt-0.5 w-0.5 flex-1 bg-hairline-soft" />
        )}
      </div>
      <div>
        <div className="font-mono text-[11.5px] font-semibold text-teal">
          {time}
        </div>
        <div className="mt-px flex items-center gap-[7px]">
          <span className="text-[13px] font-semibold">{title}</span>
          {conf && (
            <span className="rounded-[12px] bg-open-wash px-[7px] py-px text-[10px] font-bold text-open-text">
              {conf}
            </span>
          )}
        </div>
        {sub && (
          <div className="mt-0.5 font-mono text-[10.5px] text-ink-faint">
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}
