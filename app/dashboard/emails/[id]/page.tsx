import Link from "next/link";
import { notFound } from "next/navigation";
import {
  confidenceMeta,
  eventColor,
  initials,
  statusMeta,
} from "@/lib/data";
import { getEmailById } from "@/lib/queries";
import { EventGlyph } from "@/components/ui";
import { ClientTime } from "@/components/ClientTime";

const CONFIDENCE_EXPLAIN: Record<string, string> = {
  high: "A render was recorded well clear of the delivery prefetch — either a direct load from a real client, or a mail proxy fetching a pixel it had already cached. Sondar never counts an on-delivery prefetch as a confirmed open.",
  possible:
    "The signal arrived inside the delivery window, or too close to the previous one to separate from it, so it may be a proxy prefetch rather than a person. Sondar flags it as possible instead of claiming a confirmed human open.",
  none: "Delivered, but no opens or clicks have come back yet. An honest blank beats a fabricated open.",
};

export default async function EmailDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const email = await getEmailById(id);
  if (!email) notFound();

  const cm = confidenceMeta(email.conf);

  return (
    <div className="animate-[sdrIn_.3s_ease_both]">
      <Link
        href="/dashboard"
        className="mb-[18px] inline-flex items-center gap-[7px] rounded-[9px] border border-hairline bg-surface px-3 py-[7px] text-[13px] font-semibold text-ink-muted transition-colors hover:border-ink hover:text-ink"
      >
        ← Back to tracked
      </Link>

      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[1.3fr_0.9fr]">
        {/* left — timeline */}
        <div>
          <h2 className="mb-1.5 text-[23px] font-extrabold leading-[1.15] tracking-[-0.02em]">
            {email.subject}
          </h2>
          <div className="mb-6 flex flex-wrap gap-4 font-mono text-[12.5px] text-ink-muted">
            <span>
              Sent <ClientTime iso={email.sentAt} withDate />
            </span>
            <span>·</span>
            <span>◉ {email.opens} opens</span>
            <span>·</span>
            <span>→ {email.clicks} clicks</span>
          </div>

          <div className="mb-4 flex items-center gap-2.5">
            <h3 className="text-[13px] font-bold uppercase tracking-[0.05em] text-ink-faint">
              Event timeline
            </h3>
            <div className="h-px flex-1 bg-hairline-soft" />
          </div>

          <div className="relative pl-2">
            {email.timeline.map((ev, i) => {
              const isLast = i === email.timeline.length - 1;
              const evConf = ev.conf ? confidenceMeta(ev.conf) : null;
              return (
                <div
                  key={i}
                  className="relative grid grid-cols-[20px_1fr] gap-4 pb-5"
                >
                  <div className="flex flex-col items-center">
                    <EventGlyph type={ev.type} color={eventColor(ev.type)} />
                    {!isLast && (
                      <div className="mt-0.5 w-0.5 flex-1 bg-hairline-soft" />
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-[12.5px] font-semibold text-teal">
                        <ClientTime iso={ev.t} withDate />
                      </span>
                      <span className="text-[14.5px] font-semibold text-ink">
                        {ev.label}
                      </span>
                      {evConf && (
                        <span
                          className="rounded-[20px] px-2.5 py-0.5 text-[11px] font-bold"
                          style={{ background: evConf.bg, color: evConf.tc }}
                        >
                          {evConf.label}
                        </span>
                      )}
                    </div>
                    <div className="mt-[3px] font-mono text-[12px] text-ink-faint">
                      {ev.detail}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* right — confidence + recipients */}
        <div className="flex flex-col gap-4">
          <div className="rounded-[14px] border border-hairline-soft bg-surface p-4">
            <div className="mb-3 text-[11px] font-bold uppercase tracking-[0.05em] text-ink-faint">
              Confidence
            </div>
            <div className="mb-2.5 flex items-center gap-2.5">
              <span
                className="size-3 rounded-full"
                style={{ background: cm.color, boxShadow: `0 0 0 4px ${cm.bg}` }}
              />
              <span className="text-[16px] font-bold text-ink">{cm.label}</span>
            </div>
            <p className="text-[12.5px] leading-[1.5] text-ink-muted">
              {CONFIDENCE_EXPLAIN[email.conf]}
            </p>
          </div>

          <div className="rounded-[14px] border border-hairline-soft bg-surface p-4">
            <div className="mb-3.5 flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-ink-faint">
                Recipients
              </span>
              <span className="font-mono text-[11px] text-ink-faint">
                · {email.recipients.length}
              </span>
            </div>
            <div className="flex flex-col gap-3">
              {email.recipients.map((r) => {
                const sm = statusMeta(r.status);
                return (
                  <div key={r.email} className="flex items-center gap-[11px]">
                    <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-teal-wash text-[11px] font-bold text-teal">
                      {initials(r.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-semibold text-ink">
                        {r.name}
                      </div>
                      <div className="truncate font-mono text-[11px] text-ink-faint">
                        {r.email}
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-[20px] px-2 py-[3px] text-[11px] font-semibold"
                        style={{ background: sm.bg, color: sm.color }}
                      >
                        <span
                          className="size-[5px] rounded-full"
                          style={{ background: sm.dot }}
                        />
                        {sm.label}
                      </span>
                      <div className="mt-[3px] font-mono text-[10.5px] text-ink-faint">
                        {r.at ? <ClientTime iso={r.at} withDate /> : "—"}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
