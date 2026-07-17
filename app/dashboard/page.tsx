import Link from "next/link";
import { statusMeta } from "@/lib/data";
import { listEmails } from "@/lib/queries";
import { Pipeline } from "@/components/ui";

export default async function InboxPage() {
  const emails = await listEmails();
  return (
    <div className="animate-[sdrIn_.3s_ease_both]">
      <div className="mb-[22px] flex flex-wrap items-end gap-4">
        <div>
          <h2 className="mb-1 text-[24px] font-extrabold tracking-[-0.02em]">
            Tracked emails
          </h2>
          <p className="text-[14px] text-ink-muted">
            8 tracked · <span className="font-semibold text-open-text">5 opened</span> ·{" "}
            <span className="font-semibold text-click-text">3 clicked</span> ·{" "}
            <span className="font-semibold text-possible-text">2 possible</span>
          </p>
        </div>
        <div className="ml-auto flex gap-2.5">
          <div className="flex items-center gap-2 rounded-[9px] border border-hairline bg-surface px-[13px] py-2 font-mono text-[13.5px] text-ink-faint">
            ⌕ search
          </div>
          <div className="flex items-center gap-2 rounded-[9px] border border-hairline bg-surface px-[13px] py-2 text-[13.5px] font-semibold text-ink">
            All status ⌄
          </div>
        </div>
      </div>

      {/* column header */}
      <div className="grid grid-cols-[22px_1.7fr_1fr_108px_132px] gap-3.5 px-4 pb-2.5 text-[11px] font-bold uppercase tracking-[0.05em] text-ink-faint max-md:hidden">
        <span />
        <span>Subject</span>
        <span>Recipient</span>
        <span>Sent</span>
        <span>Status</span>
      </div>

      <div className="flex flex-col gap-2">
        {emails.map((e) => {
          const sm = statusMeta(e.status);
          const recipLabel = e.extra > 0 ? `${e.to} +${e.extra}` : e.to;
          return (
            <Link
              key={e.id}
              href={`/dashboard/emails/${e.id}`}
              className="group grid grid-cols-[22px_1fr_auto] items-center gap-3.5 rounded-[12px] border border-hairline-soft bg-surface px-4 py-3.5 transition-all hover:border-teal hover:shadow-[0_4px_14px_-8px_rgba(13,115,119,.4)] md:grid-cols-[22px_1.7fr_1fr_108px_132px]"
            >
              <Pipeline status={e.status} />
              <div className="min-w-0">
                <div className="truncate text-[14.5px] font-semibold text-ink">
                  {e.subject}
                </div>
                <div className="mt-[3px] flex gap-3 font-mono text-[11.5px] text-ink-faint">
                  <span>◉ {e.opens}</span>
                  <span>→ {e.clicks}</span>
                </div>
              </div>
              <div className="min-w-0 max-md:hidden">
                <div className="truncate text-[13.5px] font-semibold text-ink">
                  {recipLabel}
                </div>
                <div className="truncate font-mono text-[11.5px] text-ink-faint">
                  {e.toEmail}
                </div>
              </div>
              <div className="font-mono text-[12px] text-ink-muted max-md:hidden">
                {e.sentAt}
              </div>
              <div>
                <span
                  className="inline-flex items-center gap-1.5 rounded-[20px] px-2.5 py-1 text-[12px] font-semibold"
                  style={{ background: sm.bg, color: sm.color }}
                >
                  <span
                    className="size-1.5 rounded-full"
                    style={{ background: sm.dot }}
                  />
                  {sm.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
