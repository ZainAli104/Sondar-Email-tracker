import Link from "next/link";
import HeroScene from "./HeroScene";
import CopyCommand from "./CopyCommand";

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* dotted radial backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-55"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px,#e4e2dc 1px,transparent 0)",
          backgroundSize: "26px 26px",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 62% 26%,#000,transparent)",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 62% 26%,#000,transparent)",
        }}
      />

      <div className="relative mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-6 px-7 pb-10 pt-9 md:grid-cols-[1.02fr_1.22fr] md:gap-11 md:pt-15">
        <div className="animate-rise-in">
          <div className="mb-[26px] inline-flex items-center gap-[9px] rounded-full border border-hairline bg-surface px-3 py-1.5 text-[12.5px] font-semibold text-ink-muted">
            <span className="size-[7px] rounded-full bg-open shadow-[0_0_0_3px_#16A34A22]" />
            Open source · Self-hosted · AGPL-3.0
          </div>
          <h1 className="mb-[22px] text-[42px] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-5xl md:text-[60px]">
            Know the exact
            <br />
            moment it lands.
          </h1>
          <p className="mb-8 max-w-[480px] text-[18.5px] leading-[1.5] text-ink-muted">
            Sondar tracks email opens and link clicks for Gmail — and keeps
            every byte on{" "}
            <em className="font-semibold not-italic text-ink">your</em> server.
            Honest confidence levels, never inflated guesses.
          </p>
          <div className="mb-7 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="rounded-[11px] bg-teal px-[22px] py-[13px] text-[15px] font-bold text-white shadow-[0_2px_4px_rgba(13,115,119,.3),0_8px_20px_-8px_rgba(13,115,119,.5)] transition-all hover:-translate-y-px hover:bg-teal-deep"
            >
              Open the live dashboard
            </Link>
            <a
              href="#selfhost"
              className="flex items-center gap-2 rounded-[11px] border border-hairline bg-surface px-[22px] py-[13px] text-[15px] font-semibold text-ink transition-colors hover:border-ink"
            >
              Self-host it →
            </a>
          </div>
          <CopyCommand variant="hero" />
        </div>

        <div className="animate-[sdrIn_.7s_.1s_ease_both]">
          <HeroScene />
        </div>
      </div>

      <div className="relative mx-auto max-w-[1240px] px-7 pb-[54px] pt-2">
        <div className="flex flex-wrap items-center gap-[22px] border-t border-hairline-soft pt-[22px]">
          <span className="text-[13px] font-semibold text-ink-faint">
            Built for teams who chose self-hosted
          </span>
          <span className="font-mono text-[13px] text-ink-muted">
            Plausible-class privacy
          </span>
          <span className="text-hairline">·</span>
          <span className="font-mono text-[13px] text-ink-muted">
            GDPR-safe by design
          </span>
          <span className="text-hairline">·</span>
          <span className="font-mono text-[13px] text-ink-muted">
            No third-party metadata
          </span>
          <span className="text-hairline">·</span>
          <span className="font-mono text-[13px] text-ink-muted">
            Apple MPP-aware
          </span>
        </div>
      </div>
    </section>
  );
}
