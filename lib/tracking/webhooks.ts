/*
 * Fire-and-forget webhook dispatch. Called when a graded open or click is
 * recorded. Formats a per-provider payload (Slack/Discord get rich text,
 * n8n/HTTP get raw JSON) and posts to every enabled endpoint for the user.
 *
 * Failures are swallowed and logged — a dead webhook must never break, slow, or
 * error the tracking pixel response.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Confidence, EventType } from "@/lib/data";

export interface WebhookEvent {
  type: EventType;
  conf: Confidence | null;
  subject: string;
  recipient: string;
  detail: string | null;
  emailId: string;
}

function payloadFor(kind: string, e: WebhookEvent): unknown {
  const verb = e.type === "clicked" ? "clicked a link in" : `${e.type}`;
  const text = `📨 ${e.recipient} ${verb} "${e.subject}"${
    e.conf ? ` — ${e.conf} confidence` : ""
  }`;
  switch (kind) {
    case "Slack":
      return { text };
    case "Discord":
      return { content: text };
    default:
      // n8n / generic HTTP — raw structured event.
      return {
        event: e.type,
        confidence: e.conf,
        subject: e.subject,
        recipient: e.recipient,
        detail: e.detail,
        emailId: e.emailId,
      };
  }
}

export async function dispatchWebhooks(
  svc: SupabaseClient,
  userId: string,
  e: WebhookEvent,
): Promise<void> {
  const { data: hooks } = await svc
    .from("webhooks")
    .select("kind,url,enabled")
    .eq("user_id", userId)
    .eq("enabled", true);

  if (!hooks?.length) return;

  await Promise.allSettled(
    hooks.map((h) =>
      fetch(h.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Sondar-Webhook/1.0",
        },
        body: JSON.stringify(payloadFor(h.kind, e)),
        // A slow or redirect-looping endpoint must not hold the tracking pixel
        // open; both are bounded here rather than trusted to behave.
        redirect: "manual",
        signal: AbortSignal.timeout(8000),
      }).catch((err) => {
        console.error(`[webhook] ${h.kind} ${h.url} failed:`, err);
      }),
    ),
  );
}
