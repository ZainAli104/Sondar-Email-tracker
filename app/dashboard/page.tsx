import Link from "next/link";
import { statusMeta } from "@/lib/data";
import { isLive, listEmails, summarize } from "@/lib/queries";
import { Pipeline } from "@/components/ui";
import { ClientTime } from "@/components/ClientTime";
import SampleDataNotice from "@/components/dashboard/SampleDataNotice";

export default async function InboxPage() {
  const [emails, live] = await Promise.all([listEmails(), isLive()]);
  const s = summarize(emails);

  return (
    <div className="animate-[sdrIn_.3s_ease_both]">
      <div className="mb-[22px] flex flex-wrap items-end gap-4">
        <div>
          <h2 className="mb-1 text-[24px] font-extrabold tracking-[-0.02em]">
            Tracked emails
          </h2>
          <p className="text-[14px] text-ink-muted">
            {s.total} tracked ·{" "}
            <span className="font-semibold text-open-text">{s.opened} opened</span> ·{" "}
            <span className="font-semibold text-click-text">{s.clicked} clicked</span> ·{" "}
            <span className="font-semibold text-possible-text">
              {s.possible} possible
            </span>
          </p>
        </div>
        <div className="ml-auto flex gap-2.5">
          <Link
            href="/compose"
            className="rounded-[9px] bg-teal px-[15px] py-2 text-[13.5px] font-semibold text-white shadow-[0_1px_2px_rgba(13,115,119,.35)] transition-colors hover:bg-teal-deep"
          >
            Track a new email →
          </Link>
        </div>
      </div>

      {!live && <SampleDataNotice />}

      {emails.length === 0 ? (
        <div className="rounded-[14px] border border-dashed border-hairline bg-surface px-6 py-14 text-center">
          <div className="mx-auto mb-3 grid size-10 place-items-center rounded-full border-2 border-teal/30 font-mono text-[15px] text-teal">
            ◉
          </div>
          <h3 className="text-[16px] font-bold text-ink">Nothing tracked yet</h3>
          <p className="mx-auto mt-1.5 max-w-[380px] text-[13.5px] leading-relaxed text-ink-muted">
            Generate a tracked copy of your email, paste it into Gmail, and every
            open and click lands here — graded, never guessed.
          </p>
          <Link
            href="/compose"
            className="mt-5 inline-block rounded-[9px] bg-teal px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-teal-deep"
          >
            Track your first email →
          </Link>
        </div>
      ) : (
        <>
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
                    <ClientTime iso={e.sentAt} withDate />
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
        </>
      )}
    </div>
  );
}
