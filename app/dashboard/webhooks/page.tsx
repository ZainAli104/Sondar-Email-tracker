"use client";

import { useState } from "react";
import { webhooks as seedWebhooks } from "@/lib/data";

export default function WebhooksPage() {
  const [hooks, setHooks] = useState(seedWebhooks);
  const [fired, setFired] = useState<string | null>(null);

  const toggle = (name: string) =>
    setHooks((hs) =>
      hs.map((h) => (h.name === name ? { ...h, on: !h.on } : h)),
    );

  const testFire = (name: string) => {
    setFired(name);
    setTimeout(() => setFired((f) => (f === name ? null : f)), 1600);
  };

  return (
    <div className="max-w-[720px] animate-[sdrIn_.3s_ease_both]">
      <div className="mb-[22px]">
        <h2 className="mb-1 text-[24px] font-extrabold tracking-[-0.02em]">
          Webhooks &amp; integrations
        </h2>
        <p className="text-[14px] text-ink-muted">
          Fire a POST the instant an email is opened or a link is clicked.
          Webhook-first, no polling.
        </p>
      </div>

      {/* payload preview */}
      <div className="mb-5 overflow-hidden rounded-[16px] border border-hairline-soft bg-ink p-[18px]">
        <div className="mb-3 flex items-center gap-2">
          <span className="size-[9px] rounded-full bg-teal" />
          <span className="font-mono text-[11.5px] text-[#7c8492]">
            POST payload · on open event
          </span>
          <span className="ml-auto font-mono text-[11px] text-open">
            200 OK · 84ms
          </span>
        </div>
        <pre className="overflow-x-auto font-mono text-[12px] leading-[1.65] text-[#e9e7e2]">
          <span className="text-[#7c8492]">{"{"}</span>
          {"\n  "}
          <span className="text-[#5fb3b6]">&quot;event&quot;</span>:{" "}
          <span className="text-[#8fd19e]">&quot;email.opened&quot;</span>,
          {"\n  "}
          <span className="text-[#5fb3b6]">&quot;confidence&quot;</span>:{" "}
          <span className="text-[#8fd19e]">&quot;high&quot;</span>,{"\n  "}
          <span className="text-[#5fb3b6]">&quot;subject&quot;</span>:{" "}
          <span className="text-[#8fd19e]">
            &quot;Q3 partnership proposal&quot;
          </span>
          ,{"\n  "}
          <span className="text-[#5fb3b6]">&quot;recipient&quot;</span>:{" "}
          <span className="text-[#8fd19e]">&quot;dana@meridian.co&quot;</span>,
          {"\n  "}
          <span className="text-[#5fb3b6]">&quot;client&quot;</span>:{" "}
          <span className="text-[#8fd19e]">
            &quot;Gmail · macOS · Chrome&quot;
          </span>
          ,{"\n  "}
          <span className="text-[#5fb3b6]">&quot;opened_at&quot;</span>:{" "}
          <span className="text-[#8fd19e]">
            &quot;2025-03-14T14:32:07Z&quot;
          </span>
          {"\n"}
          <span className="text-[#7c8492]">{"}"}</span>
        </pre>
      </div>

      {/* endpoints */}
      <div className="flex flex-col gap-2.75">
        {hooks.map((w) => (
          <div
            key={w.name}
            className="flex items-center gap-3.5 rounded-[14px] border border-hairline-soft bg-surface p-4"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-[#F4F3EE] text-[18px]">
              {w.icon}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[14.5px] font-semibold text-ink">
                {w.name}
              </div>
              <div className="truncate font-mono text-[11.5px] text-ink-faint">
                {w.url}
              </div>
            </div>
            <button
              type="button"
              onClick={() => testFire(w.name)}
              className="shrink-0 cursor-pointer rounded-[8px] border border-hairline bg-surface px-3 py-1.5 text-[12.5px] font-semibold text-teal transition-colors hover:border-teal hover:bg-[#F7FBFA]"
            >
              {fired === w.name ? "✓ Fired" : "Test-fire"}
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={w.on}
              aria-label={`Toggle ${w.name}`}
              onClick={() => toggle(w.name)}
              className="relative h-[23px] w-10 shrink-0 cursor-pointer rounded-[20px] transition-colors"
              style={{ background: w.on ? "#0D7377" : "#D9D6CF" }}
            >
              <span
                className="absolute top-[2.5px] size-[18px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,.2)] transition-all"
                style={{ left: w.on ? "19px" : "2.5px" }}
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
