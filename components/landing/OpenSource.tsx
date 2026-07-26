const STATS = [
  { val: "4,812", label: "GitHub stars" },
  { val: "137", label: "Contributors" },
  { val: "AGPL", label: "3.0 license" },
  { val: "0", label: "Bytes sent to us" },
];

const CONTRIBUTORS = [
  { initials: "JK", bg: "#0D7377" },
  { initials: "MR", bg: "#16A34A" },
  { initials: "TV", bg: "#3B5BDB" },
  { initials: "SL", bg: "#D97706" },
  { initials: "+9", bg: "#5C6470" },
];

export default function OpenSource() {
  return (
    <section
      id="opensource"
      className="mx-auto max-w-[1240px] px-7 pb-15 pt-5"
    >
      <div className="reveal overflow-hidden rounded-[22px] border border-hairline bg-gradient-to-b from-surface to-surface-2 p-11">
        <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2">
          <div>
            <div className="mb-3.5 font-mono text-[12.5px] font-semibold tracking-[0.04em] text-teal">
              04 — OPEN SOURCE
            </div>
            <h2 className="mb-4 text-[36px] font-extrabold leading-[1.1] tracking-[-0.03em] max-md:text-[30px]">
              Don&apos;t trust us.
              <br />
              Audit the code.
            </h2>
            <p className="mb-[26px] text-[16px] leading-[1.6] text-ink-muted">
              Sondar is AGPL-3.0. Every line of the tracking logic — how a pixel
              becomes an &quot;open&quot;, how a proxy gets flagged — is public.
              Fork it, self-host it, send a PR.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="https://github.com/ZainAli104/Sondar-Email-tracker"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-[9px] rounded-[11px] bg-ink px-[18px] py-3 text-[14.5px] font-semibold text-white transition-colors hover:bg-black"
              >
                <span className="font-mono">★</span> Star on GitHub
              </a>
              <a
                href="https://github.com/ZainAli104/Sondar-Email-tracker#readme"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-[9px] rounded-[11px] border border-hairline bg-surface px-[18px] py-3 text-[14.5px] font-semibold text-ink transition-colors hover:border-ink"
              >
                Read the docs →
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {STATS.map((s) => (
              <div
                key={s.label}
                className="rounded-[14px] border border-hairline-soft bg-surface p-5"
              >
                <div className="font-mono text-[28px] font-semibold tracking-[-0.02em] text-ink">
                  {s.val}
                </div>
                <div className="mt-1 text-[13px] text-ink-muted">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-2.5 border-t border-hairline-soft pt-[26px]">
          <span className="mr-1.5 text-[13px] font-semibold text-ink-faint">
            Recent contributors
          </span>
          <div className="flex">
            {CONTRIBUTORS.map((c) => (
              <span
                key={c.initials}
                className="-ml-1.5 grid size-[30px] place-items-center rounded-full border-2 border-white text-[11px] font-bold text-white"
                style={{ background: c.bg }}
              >
                {c.initials}
              </span>
            ))}
          </div>
          <span className="ml-auto font-mono text-xs text-ink-faint">
            last commit · 4 hours ago
          </span>
        </div>
      </div>
    </section>
  );
}
