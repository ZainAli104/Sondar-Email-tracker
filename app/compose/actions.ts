"use server";

/*
 * Generate a tracked copy of an email, ready to paste into Gmail.
 *
 * Mirrors app/api/send/route.ts, with two differences: the user comes from the
 * verified session (never a client-supplied `userId`), and it returns the
 * rendered HTML to the UI instead of a JSON payload. It does NOT send mail —
 * you paste the result into Gmail and send it yourself.
 */

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getServiceClient } from "@/lib/supabase";
import { getAuthedUser } from "@/lib/supabase/server";
import { injectTracking } from "@/lib/tracking/inject";
import { clickToken, clientIp, pixelToken } from "@/lib/tracking/tokens";

export interface ComposeResult {
  error: string | null;
  emailId?: string;
  /** Tracked HTML per recipient, ready to paste. */
  outputs?: { name: string; address: string; html: string }[];
  trackedFrom?: string;
}

/** Escape user-supplied text before it goes into the email body. */
function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Turn a plain-text message into simple email HTML, linkifying bare URLs. */
function toHtml(message: string): string {
  const paras = message
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const body = paras
    .map((p) => {
      const withBreaks = esc(p).replace(/\n/g, "<br />");
      const linked = withBreaks.replace(
        /(https?:\/\/[^\s<]+)/g,
        '<a href="$1">$1</a>',
      );
      return `<p style="margin:0 0 14px;line-height:1.6">${linked}</p>`;
    })
    .join("\n");

  return `<div style="font-family:-apple-system,Segoe UI,sans-serif;font-size:14px;color:#16181d">\n${body}\n</div>`;
}

function baseUrl(): string {
  return (process.env.NEXT_PUBLIC_TRACK_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  );
}

export async function generateTracked(
  _prev: ComposeResult,
  formData: FormData,
): Promise<ComposeResult> {
  const user = await getAuthedUser();
  if (!user) return { error: "You need to be signed in." };

  const subject = String(formData.get("subject") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const rawRecipients = String(formData.get("recipients") ?? "").trim();

  if (!subject) return { error: "Give the email a subject." };
  if (!message) return { error: "Write a message body." };
  if (!rawRecipients) return { error: "Add at least one recipient." };

  // Accept "Name <a@b.co>", bare addresses, comma- or newline-separated.
  const recipients = rawRecipients
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((entry) => {
      const m = entry.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
      if (m) return { name: m[1] || m[2].split("@")[0], address: m[2].trim() };
      return { name: entry.split("@")[0], address: entry };
    });

  const bad = recipients.find((r) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.address));
  if (bad) return { error: `"${bad.address}" doesn't look like an email address.` };

  const svc = getServiceClient();
  if (!svc) {
    return {
      error:
        "Supabase isn't configured on the server. Set SUPABASE_SECRET_KEY in .env.local.",
    };
  }

  // The sender's IP at generation time. The pixel URL goes live the moment the
  // tracked copy is pasted into Gmail compose, where the sender's own browser
  // renders it — recordOpen drops hits from this IP so they never appear as
  // opens.
  const senderIp = clientIp(await headers());

  const { data: email, error: emailErr } = await svc
    .from("emails")
    .insert({
      user_id: user.id,
      subject,
      status: "sent",
      conf: "none",
      sender_ip: senderIp,
    })
    .select("id")
    .single();

  if (emailErr || !email) {
    return { error: emailErr?.message ?? "Could not create the email record." };
  }

  const base = baseUrl();
  const html = toHtml(message);
  const outputs: NonNullable<ComposeResult["outputs"]> = [];

  for (const r of recipients) {
    const px = pixelToken();
    const { data: rcpt } = await svc
      .from("recipients")
      .insert({
        email_id: email.id,
        name: r.name,
        address: r.address,
        status: "delivered",
        conf: "none",
        pixel_token: px,
      })
      .select("id")
      .single();

    if (!rcpt) continue;

    const injected = injectTracking(html, base, px, clickToken);

    if (injected.links.length) {
      await svc.from("links").insert(
        injected.links.map((l) => ({
          recipient_id: rcpt.id,
          click_token: l.clickToken,
          target_url: l.targetUrl,
        })),
      );
    }

    await svc.from("events").insert([
      {
        recipient_id: rcpt.id,
        email_id: email.id,
        type: "sent",
        detail: "Tracked copy generated",
      },
    ]);

    outputs.push({ name: r.name, address: r.address, html: injected.html });
  }

  if (!outputs.length) {
    return { error: "Could not create recipient records." };
  }

  revalidatePath("/dashboard");

  return { error: null, emailId: email.id, outputs, trackedFrom: base };
}
