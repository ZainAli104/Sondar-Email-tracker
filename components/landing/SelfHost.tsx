const CHECKS = [
  "Docker Compose — Postgres + app + pixel endpoint, wired",
  "Bring your own Google OAuth — no shared credentials, ever",
  "Runs on a $5 VPS, a homelab box, or behind your VPN",
];

const TERMINAL_LINES = [
  { label: "Network sondar_net", state: "Created" },
  { label: "Container sondar-postgres", state: "Healthy" },
  { label: "Container sondar-app", state: "Started" },
  { label: "Container sondar-pixel", state: "Started" },
];

export default function SelfHost() {
  return (
    <section
      id="selfhost"
      className="relative mt-11 overflow-hidden bg-ink-panel text-[#e9e7e2]"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px,rgba(255,255,255,.05) 1px,transparent 0)",
          backgroundSize: "28px 28px",
        }}
      />
      <div className="reveal relative mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-14 px-7 py-20 md:grid-cols-[1fr_1.1fr]">
        <div>
          <div className="mb-3.5 font-mono text-[12.5px] font-semibold tracking-[0.04em] text-[#2F9E9E]">
            02 — SELF-HOST
          </div>
          <h2 className="mb-[18px] text-[40px] font-extrabold leading-[1.08] tracking-[-0.03em] text-white max-md:text-[30px]">
            Your server.
            <br />
            Your data. One command.
          </h2>
          <p className="mb-[26px] text-[17px] leading-[1.6] text-[#a7adba]">
            No SaaS account. No email metadata leaving your network. Pull the
            image, point it at your Postgres, and Sondar is tracking in under a
            minute — GDPR-safe because the data never leaves your
            infrastructure.
          </p>
          <div className="flex flex-col gap-3.5">
            {CHECKS.map((c) => (
              <div key={c} className="flex items-start gap-3">
                <span className="mt-px font-mono text-[14px] text-open">✓</span>
                <span className="text-[14.5px] text-[#d5d8df]">{c}</span>
              </div>
            ))}
          </div>
        </div>

        {/* terminal */}
        <div className="overflow-hidden rounded-[14px] border border-[#262a33] bg-ink-panel-2 shadow-[0_40px_80px_-40px_rgba(0,0,0,.8)]">
          <div className="flex items-center gap-2 border-b border-[#1c1f27] bg-[#14171d] px-[15px] py-3">
            <span className="size-[11px] rounded-full bg-[#3a3f4b]" />
            <span className="size-[11px] rounded-full bg-[#3a3f4b]" />
            <span className="size-[11px] rounded-full bg-[#3a3f4b]" />
            <span className="ml-2.5 font-mono text-[11.5px] text-[#6b7280]">
              ~/sondar — zsh
            </span>
          </div>
          <div className="p-5 font-mono text-[13px] leading-[1.8]">
            <div>
              <span className="text-[#2F9E9E]">➜</span>{" "}
              <span className="text-[#6b7280]">~/sondar</span>{" "}
              <span className="text-[#e9e7e2]">docker compose up -d</span>
            </div>
            <div className="text-ink-faint">[+] Running 4/4</div>
            {TERMINAL_LINES.map((l) => (
              <div key={l.label} className="flex">
                <span className="text-open">✔</span>
                <span className="ml-2 text-[#a7adba]">{l.label}</span>
                <span className="ml-auto text-[#6b7280]">{l.state}</span>
              </div>
            ))}
            <div className="mt-2.5 text-[#e9e7e2]">
              Sondar <span className="text-[#2F9E9E]">v1.4.2</span> ready →{" "}
              <span className="text-[#5fb3b6] underline">
                https://sondar.local
              </span>
            </div>
            <div className="mt-2.5">
              <span className="text-[#2F9E9E]">➜</span>{" "}
              <span className="text-[#6b7280]">~/sondar</span>{" "}
              <span className="text-[#e9e7e2]">_</span>
              <span className="ml-px inline-block h-[15px] w-2 animate-[sdrBlink_1.1s_step-end_infinite] align-middle bg-[#2F9E9E]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
