"use client";

import { useState } from "react";

/**
 * The click-to-copy `docker compose up` chip. Two visual variants matching
 * the HTML source: a dark inline chip on the hero and a bordered dark panel
 * in the closing CTA.
 */
export default function CopyCommand({
  command = "docker compose up -d sondar",
  variant = "hero",
}: {
  command?: string;
  variant?: "hero" | "cta";
}) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard?.writeText(command).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const label = copied ? "✓ copied" : "click to copy";

  if (variant === "cta") {
    return (
      <button
        type="button"
        onClick={copy}
        className="inline-flex cursor-pointer items-center gap-3 rounded-[11px] border border-[#262a33] bg-ink-panel-2 px-[18px] py-[13px] transition-colors hover:border-teal"
        aria-label={`Copy command: ${command}`}
      >
        <span className="font-mono text-[13px] text-[#2F9E9E]">$</span>
        <span className="font-mono text-[13px] text-[#e9e7e2]">{command}</span>
        <span className="font-mono text-[11px] text-[#6b7280]">{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex max-w-full cursor-pointer items-center gap-3 overflow-hidden rounded-[11px] border border-hairline bg-ink px-[14px] py-[11px] transition-colors hover:border-teal"
      aria-label={`Copy command: ${command}`}
    >
      <span className="font-mono text-[13px] font-semibold text-teal">$</span>
      <span className="truncate font-mono text-[13px] text-[#e9e7e2]">
        {command}
      </span>
      <span className="ml-auto border-l border-[#333] pl-2 font-mono text-[11px] text-[#7c8492]">
        {label}
      </span>
    </button>
  );
}
