interface Row {
  label: string;
  /** true = check, false = cross, string = muted text */
  sondar: true;
  closed: boolean | string;
}

const ROWS: Row[] = [
  { label: "Your data stays on your server", sondar: true, closed: false },
  { label: "Honest confidence levels", sondar: true, closed: "inflated opens" },
  { label: "Webhooks (Slack, n8n, Discord)", sondar: true, closed: "paid tiers only" },
  { label: "Auditable, open-source code", sondar: true, closed: false },
  { label: "GDPR-safe by architecture", sondar: true, closed: "DPA required" },
];

export default function Comparison() {
  return (
    <section id="compare" className="mx-auto max-w-[1100px] px-7 pb-18 pt-5">
      <div className="reveal mx-auto mb-9 max-w-[600px] text-center">
        <div className="mb-3.5 font-mono text-[12.5px] font-semibold tracking-[0.04em] text-teal">
          05 — VS CLOSED SAAS
        </div>
        <h2 className="text-[36px] font-extrabold leading-[1.1] tracking-[-0.03em] max-md:text-[30px]">
          Same signal.
          <br />
          Without the surveillance tax.
        </h2>
      </div>

      <div className="reveal overflow-hidden rounded-[18px] border border-hairline bg-surface">
        <div className="grid grid-cols-[1.4fr_1fr_1fr]">
          {/* header */}
          <div className="border-b border-hairline-soft px-[22px] py-[18px]" />
          <div className="border-b border-l border-hairline-soft bg-[#F7FBFA] px-[22px] py-[18px] text-center">
            <div className="text-[16px] font-extrabold text-teal">Sondar</div>
            <div className="mt-0.5 text-[11.5px] text-ink-muted">
              self-hosted
            </div>
          </div>
          <div className="border-b border-l border-hairline-soft px-[22px] py-[18px] text-center">
            <div className="text-[16px] font-bold text-ink-muted">
              Closed SaaS
            </div>
            <div className="mt-0.5 text-[11.5px] text-ink-faint">
              Mailtrack, etc.
            </div>
          </div>

          {/* rows */}
          {ROWS.map((r, i) => (
            <Cells key={r.label} row={r} last={false} idx={i} />
          ))}

          {/* cost row (no bottom border) */}
          <div className="px-[22px] py-4 text-[14.5px] font-semibold text-ink">
            Monthly cost per seat
          </div>
          <div className="border-l border-hairline-soft bg-[#F7FBFA] px-[22px] py-4 text-center font-mono font-semibold text-teal">
            $0
          </div>
          <div className="border-l border-hairline-soft px-[22px] py-4 text-center font-mono text-ink-muted">
            $5–29
          </div>
        </div>
      </div>
    </section>
  );
}

function Cells({ row }: { row: Row; last: boolean; idx: number }) {
  return (
    <>
      <div className="border-b border-hairline-soft px-[22px] py-4 text-[14.5px] font-semibold text-ink">
        {row.label}
      </div>
      <div className="border-b border-l border-hairline-soft bg-[#F7FBFA] px-[22px] py-4 text-center font-bold text-open">
        ✓
      </div>
      <div className="flex items-center justify-center border-b border-l border-hairline-soft px-[22px] py-4 text-center">
        {typeof row.closed === "string" ? (
          <span className="text-[12.5px] text-ink-faint">{row.closed}</span>
        ) : (
          <span className="font-bold text-[#c9c7c0]">✕</span>
        )}
      </div>
    </>
  );
}
