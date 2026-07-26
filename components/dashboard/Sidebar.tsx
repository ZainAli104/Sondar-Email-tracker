"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  key: string;
  href: string;
  icon: string;
  label: string;
  badge?: string;
  badgeBg?: string;
  badgeColor?: string;
}

const NAV: NavItem[] = [
  { key: "compose", href: "/compose", icon: "✎", label: "Track new" },
  { key: "inbox", href: "/dashboard", icon: "✉", label: "Tracked" },
  { key: "feed", href: "/dashboard/activity", icon: "⚡", label: "Live feed", badge: "live", badgeBg: "#FBF1E3", badgeColor: "#b45309" },
  { key: "analytics", href: "/dashboard/analytics", icon: "▦", label: "Analytics" },
  { key: "webhooks", href: "/dashboard/webhooks", icon: "⇄", label: "Webhooks" },
];

export default function Sidebar() {
  const pathname = usePathname();

  const isActive = (item: NavItem) => {
    if (item.key === "inbox") {
      return (
        pathname === "/dashboard" || pathname.startsWith("/dashboard/emails")
      );
    }
    return pathname.startsWith(item.href);
  };

  return (
    <aside className="border-hairline py-[26px] pr-5 md:border-r">
      <div className="sticky top-[88px] flex flex-col gap-[3px]">
        <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.08em] text-ink-faint">
          Workspace
        </div>

        {NAV.map((item) => {
          const active = isActive(item);
          return (
            <Link
              key={item.key}
              href={item.href}
              className="flex items-center gap-2.5 rounded-[9px] px-3 py-[9px] text-[14px] transition-colors"
              style={{
                fontWeight: active ? 600 : 500,
                background: active ? "#EAF3F3" : "transparent",
                color: active ? "#0D7377" : "#5C6470",
              }}
            >
              <span className="w-4 text-center text-[13px]">{item.icon}</span>
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge && (
                <span
                  className="rounded-[20px] px-[7px] py-px font-mono text-[10.5px] font-semibold"
                  style={{ background: item.badgeBg, color: item.badgeColor }}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}

        <div className="mt-6 rounded-[12px] border border-hairline bg-surface p-[13px]">
          <div className="mb-[9px] text-[12px] font-semibold text-ink-muted">
            This server
          </div>
          <div className="mb-1.5 flex items-center gap-2">
            <span className="size-[7px] rounded-full bg-open shadow-[0_0_0_3px_#16A34A22]" />
            <span className="font-mono text-[12px] text-ink">sondar.local</span>
          </div>
          <div className="font-mono text-[11px] text-ink-faint">
            v1.4.2 · up 21d · AGPL
          </div>
        </div>
      </div>
    </aside>
  );
}
