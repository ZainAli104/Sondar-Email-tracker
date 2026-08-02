import { isLive, listWebhooks } from "@/lib/queries";
import SampleDataNotice from "@/components/dashboard/SampleDataNotice";
import WebhookList from "./WebhookList";

export const dynamic = "force-dynamic";

export default async function WebhooksPage() {
  const [hooks, live] = await Promise.all([listWebhooks(), isLive()]);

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

      {!live && <SampleDataNotice />}

      {/* payload preview */}
      <div className="mb-5 overflow-hidden rounded-[16px] border border-hairline-soft bg-ink p-[18px]">
        <div className="mb-3 flex items-center gap-2">
          <span className="size-[9px] rounded-full bg-teal" />
          <span className="font-mono text-[11.5px] text-[#7c8492]">
            POST payload · on open event
          </span>
          <span className="ml-auto font-mono text-[11px] text-[#7c8492]">
            example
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
          <span className="text-[#5fb3b6]">&quot;detail&quot;</span>:{" "}
          <span className="text-[#8fd19e]">
            &quot;Gmail · macOS · Chrome&quot;
          </span>
          ,{"\n  "}
          <span className="text-[#5fb3b6]">&quot;emailId&quot;</span>:{" "}
          <span className="text-[#8fd19e]">
            &quot;3f2a…&quot;
          </span>
          {"\n"}
          <span className="text-[#7c8492]">{"}"}</span>
        </pre>
        <p className="mt-3 border-t border-white/10 pt-3 font-mono text-[11px] leading-relaxed text-[#7c8492]">
          Slack and Discord endpoints receive their own message format instead.
        </p>
      </div>

      <WebhookList initial={hooks} live={live} />
    </div>
  );
}
