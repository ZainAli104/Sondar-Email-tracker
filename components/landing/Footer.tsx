import Link from "next/link";
import { Logo } from "@/components/ui";
import CopyCommand from "./CopyCommand";

const FOOTER_LINKS = [
  { href: "https://github.com/ZainAli104/Sondar-Email-tracker", label: "GitHub", external: true },
  { href: "#", label: "Docs" },
  { href: "#", label: "Privacy" },
  { href: "#compare", label: "Compare" },
];

/** Closing CTA band + footer — the dark section that ends the landing page. */
export default function Footer() {
  return (
    <section className="relative overflow-hidden bg-ink-panel text-[#e9e7e2]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px,rgba(255,255,255,.05) 1px,transparent 0)",
          backgroundSize: "28px 28px",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 100% at 50% 0%,#000,transparent)",
          maskImage:
            "radial-gradient(ellipse 70% 100% at 50% 0%,#000,transparent)",
        }}
      />
      <div className="relative mx-auto max-w-[1240px] px-7 pb-10 pt-20">
        <div className="mx-auto mb-16 max-w-[640px] text-center">
          <h2 className="mb-[18px] text-[44px] font-extrabold leading-[1.06] tracking-[-0.03em] text-white max-md:text-[32px]">
            Track the truth.
            <br />
            Host it yourself.
          </h2>
          <p className="mb-[30px] text-[17px] text-[#a7adba]">
            Open the dashboard, or spin up your own instance in a minute.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard"
              className="rounded-[11px] bg-teal px-6 py-3.5 text-[15px] font-bold text-white transition-colors hover:bg-[#0f8286]"
            >
              Open the live dashboard
            </Link>
            <CopyCommand variant="cta" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-[#1c1f27] pt-8">
          <div className="flex items-center gap-2.5">
            <Logo size={22} color="#2F9E9E" dark />
            <span className="text-[16px] font-extrabold text-white">Sondar</span>
          </div>
          <span className="font-mono text-xs text-[#6b7280]">
            Honest email tracking · self-hosted · AGPL-3.0
          </span>
          <div className="ml-auto flex gap-[22px] text-[13.5px]">
            {FOOTER_LINKS.map((l) =>
              l.external ? (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#a7adba] hover:text-white"
                >
                  {l.label}
                </a>
              ) : (
                <a
                  key={l.label}
                  href={l.href}
                  className="text-[#a7adba] hover:text-white"
                >
                  {l.label}
                </a>
              ),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
