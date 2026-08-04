"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui";
import AccountMenu from "@/components/AccountMenu";

const LINKS = [
  { href: "/#product", label: "Product" },
  { href: "/#selfhost", label: "Self-host" },
  { href: "/#opensource", label: "Open source" },
  { href: "/#compare", label: "Compare" },
];

/**
 * Shared sticky nav. On the landing page it shows the section links and an
 * "Open dashboard →" CTA; inside the dashboard it flips to "← Landing page".
 */
export default function Nav({
  userEmail = null,
  stars = 0,
}: {
  userEmail?: string | null;
  stars?: number;
}) {
  const pathname = usePathname();
  const inApp =
    pathname.startsWith("/dashboard") || pathname.startsWith("/compose");

  return (
    <div className="sticky top-0 z-50 border-b border-hairline bg-paper/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-7 px-7">
        <Link href="/" className="flex items-center gap-[11px]">
          <Logo size={26} />
          <span className="text-[18px] font-extrabold tracking-[-0.02em]">
            Sondar
          </span>
        </Link>

        {!inApp && (
          <div className="ml-2 hidden gap-[26px] md:flex">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-[14.5px] font-medium text-ink-muted transition-colors hover:text-teal"
              >
                {l.label}
              </a>
            ))}
          </div>
        )}

        <div className="ml-auto flex items-center gap-3">
          <a
            href="https://github.com/ZainAli104/Sondar-Email-tracker"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-[9px] border border-hairline bg-surface px-3 py-[7px] text-[13.5px] font-semibold text-ink transition-colors hover:border-teal hover:text-teal"
          >
            <span className="font-mono text-xs">
              ★ {stars.toLocaleString("en-US")}
            </span>
          </a>
          <Link
            href={inApp ? "/" : "/dashboard"}
            className="rounded-[9px] bg-teal px-[15px] py-2 text-[13.5px] font-semibold text-white shadow-[0_1px_2px_rgba(13,115,119,.35)] transition-colors hover:bg-teal-deep"
          >
            {inApp ? "← Landing page" : "Open dashboard →"}
          </Link>
          <AccountMenu email={userEmail} />
        </div>
      </div>
    </div>
  );
}
