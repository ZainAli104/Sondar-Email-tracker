/*
 * Server-side recording of open/click events. Shared by the /o and /c route
 * handlers. Uses the service-role client (bypasses RLS) since tracking hits
 * have no authenticated user session.
 *
 * Each function:
 *   1. Resolves the opaque token to its recipient/email/link row.
 *   2. Grades confidence (opens) or records the click.
 *   3. Appends an immutable `events` row (drives timeline + activity feed).
 *   4. Rolls up denormalized counters/status on the recipient + email.
 *   5. Fires webhooks fire-and-forget.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Confidence, EmailStatus } from "@/lib/data";
import { gradeOpen } from "@/lib/tracking/confidence";
import { dispatchWebhooks } from "@/lib/tracking/webhooks";

export interface RequestMeta {
  userAgent: string | null;
  ip: string | null;
}

/** Record a pixel open. Returns whether an event was written (false if ignored). */
export async function recordOpen(
  svc: SupabaseClient,
  pixelToken: string,
  meta: RequestMeta,
): Promise<boolean> {
  const { data: rcpt } = await svc
    .from("recipients")
    .select("id,email_id,opens,status,name,address,emails(user_id,subject,sent_at)")
    .eq("pixel_token", pixelToken)
    .maybeSingle();

  if (!rcpt) return false;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const email = (rcpt as any).emails;
  const sentAt = email?.sent_at ? new Date(email.sent_at).getTime() : null;
  const msSinceDelivery = sentAt !== null ? Date.now() - sentAt : null;

  const grade = gradeOpen({
    userAgent: meta.userAgent,
    ip: meta.ip,
    msSinceDelivery,
  });

  if (grade.ignore) return false;

  const now = new Date().toISOString();

  await svc.from("events").insert({
    recipient_id: rcpt.id,
    email_id: rcpt.email_id,
    type: "opened",
    conf: grade.conf,
    detail: grade.detail,
    user_agent: meta.userAgent,
    ip: meta.ip,
  });

  // Roll up recipient. "high" open promotes status to opened; a possible open
  // only sets "possible" if not already at a stronger state.
  const nextStatus: EmailStatus =
    rcpt.status === "clicked"
      ? "clicked"
      : grade.conf === "high"
        ? "opened"
        : rcpt.status === "opened"
          ? "opened"
          : "possible";

  await svc
    .from("recipients")
    .update({
      opens: (rcpt.opens ?? 0) + 1,
      status: nextStatus,
      conf: bestConf(rcpt.status, grade.conf),
      last_open_at: now,
      ...(rcpt.opens ? {} : { first_open_at: now }),
    })
    .eq("id", rcpt.id);

  await rollUpEmail(svc, rcpt.email_id);

  if (email?.user_id) {
    void dispatchWebhooks(svc, email.user_id, {
      type: "opened",
      conf: grade.conf,
      subject: email.subject,
      recipient: rcpt.name,
      detail: grade.detail,
      emailId: rcpt.email_id,
    });
  }

  return true;
}

/** Record a click and return the target URL to redirect to (null if unknown). */
export async function recordClick(
  svc: SupabaseClient,
  clickToken: string,
  meta: RequestMeta,
): Promise<string | null> {
  const { data: link } = await svc
    .from("links")
    .select(
      "id,target_url,clicks,recipient_id,recipients(id,email_id,name,emails(user_id,subject))",
    )
    .eq("click_token", clickToken)
    .maybeSingle();

  if (!link) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rcpt = (link as any).recipients;
  const email = rcpt?.emails;

  // A click is a deliberate human action — always high confidence.
  await svc.from("events").insert({
    recipient_id: link.recipient_id,
    email_id: rcpt?.email_id,
    type: "clicked",
    conf: "high",
    detail: `Clicked → ${safeHost(link.target_url)}`,
    user_agent: meta.userAgent,
    ip: meta.ip,
  });

  await svc.from("links").update({ clicks: (link.clicks ?? 0) + 1 }).eq("id", link.id);

  await svc
    .from("recipients")
    .update({ status: "clicked", conf: "high" })
    .eq("id", link.recipient_id);

  if (rcpt?.email_id) await rollUpEmail(svc, rcpt.email_id);

  if (email?.user_id) {
    void dispatchWebhooks(svc, email.user_id, {
      type: "clicked",
      conf: "high",
      subject: email.subject,
      recipient: rcpt?.name ?? "Recipient",
      detail: `Clicked ${safeHost(link.target_url)}`,
      emailId: rcpt?.email_id,
    });
  }

  return link.target_url;
}

/** Recompute an email's aggregate status/conf/counters from its recipients. */
async function rollUpEmail(svc: SupabaseClient, emailId: string): Promise<void> {
  const { data: rcpts } = await svc
    .from("recipients")
    .select("status,conf,opens")
    .eq("email_id", emailId);
  if (!rcpts?.length) return;

  const totalOpens = rcpts.reduce((n, r) => n + (r.opens ?? 0), 0);
  const rank: Record<EmailStatus, number> = {
    none: 0, sent: 1, delivered: 2, possible: 3, opened: 4, clicked: 5,
  };
  const status = rcpts.reduce<EmailStatus>(
    (best, r) => (rank[r.status as EmailStatus] > rank[best] ? (r.status as EmailStatus) : best),
    "sent",
  );
  const conf: Confidence = rcpts.some((r) => r.conf === "high")
    ? "high"
    : rcpts.some((r) => r.conf === "possible")
      ? "possible"
      : "none";

  await svc.from("emails").update({ status, conf, opens: totalOpens }).eq("id", emailId);
}

/** Keep the stronger of two confidences. */
function bestConf(prev: unknown, next: Confidence): Confidence {
  const rank: Record<Confidence, number> = { none: 0, possible: 1, high: 2 };
  const p = (prev as Confidence) ?? "none";
  return rank[next] >= rank[p] ? next : p;
}

function safeHost(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url.slice(0, 40);
  }
}
