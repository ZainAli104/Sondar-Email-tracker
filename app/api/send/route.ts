/*
 * Test-send endpoint:  POST /api/send
 *
 * Stand-in for the (not-yet-built) Chrome extension. Given a subject, body, and
 * recipients, it:
 *   1. Creates the email + recipient rows.
 *   2. Mints a pixel token per recipient and click tokens per link.
 *   3. Injects the pixel + rewrites links in the body (per recipient).
 *   4. Records the initial "sent" (and "delivered") timeline events.
 *   5. Returns the tracked HTML for each recipient so you can paste it into
 *      Gmail and send manually, then watch opens/clicks land in the dashboard.
 *
 * It does NOT send email itself — real SMTP/Gmail sending arrives with the
 * extension milestone. Auth is likewise deferred: pass an explicit `userId`
 * (any existing auth.users id) for now.
 *
 *   curl -X POST localhost:3000/api/send -H 'content-type: application/json' \
 *     -d '{"userId":"<uuid>","subject":"Hi","html":"<p><a href=\"https://example.com\">link</a></p>","recipients":[{"name":"Dana","address":"dana@x.co"}]}'
 */

import { NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";
import { injectTracking } from "@/lib/tracking/inject";
import { clickToken, pixelToken } from "@/lib/tracking/tokens";

export const dynamic = "force-dynamic";

interface SendBody {
  userId: string;
  subject: string;
  html: string;
  recipients: { name: string; address: string }[];
}

function baseUrl(req: Request): string {
  return process.env.NEXT_PUBLIC_TRACK_URL ?? new URL(req.url).origin;
}

export async function POST(req: Request) {
  const svc = getServiceClient();
  if (!svc) {
    return NextResponse.json(
      { error: "Supabase not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY." },
      { status: 503 },
    );
  }

  let body: SendBody;
  try {
    body = (await req.json()) as SendBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { userId, subject, html, recipients } = body;
  if (!userId || !subject || !html || !recipients?.length) {
    return NextResponse.json(
      { error: "userId, subject, html, and at least one recipient are required." },
      { status: 400 },
    );
  }

  const { data: email, error: emailErr } = await svc
    .from("emails")
    .insert({ user_id: userId, subject, status: "sent", conf: "none" })
    .select("id")
    .single();

  if (emailErr || !email) {
    return NextResponse.json({ error: emailErr?.message ?? "Insert failed" }, { status: 500 });
  }

  const base = baseUrl(req);
  const out: { name: string; address: string; html: string }[] = [];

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
      { recipient_id: rcpt.id, email_id: email.id, type: "sent", detail: "Sent (test-send)" },
      { recipient_id: rcpt.id, email_id: email.id, type: "delivered", detail: "Accepted" },
    ]);

    out.push({ name: r.name, address: r.address, html: injected.html });
  }

  await svc.from("emails").update({ status: "delivered" }).eq("id", email.id);

  return NextResponse.json({ emailId: email.id, recipients: out });
}
