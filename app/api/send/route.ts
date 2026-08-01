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
 * extension milestone.
 *
 * Auth: the owning user comes from the verified session cookie, NEVER from the
 * request body. An earlier revision accepted a client-supplied `userId` and
 * wrote with the RLS-bypassing secret key, which let an unauthenticated caller
 * plant emails, links, and webhook-triggering events under any account. Writes
 * now go through the session-bound client so the RLS policies in
 * supabase/schema.sql enforce ownership as a second layer. Mirrors
 * app/compose/actions.ts.
 *
 *   curl -X POST localhost:3000/api/send -H 'content-type: application/json' \
 *     -b '<session cookies>' \
 *     -d '{"subject":"Hi","html":"<p><a href=\"https://example.com\">link</a></p>","recipients":[{"name":"Dana","address":"dana@x.co"}]}'
 */

import { NextResponse } from "next/server";
import { createClient, getAuthedUser } from "@/lib/supabase/server";
import { injectTracking } from "@/lib/tracking/inject";
import { clickToken, clientIp, pixelToken } from "@/lib/tracking/tokens";

export const dynamic = "force-dynamic";

interface SendBody {
  subject: string;
  html: string;
  recipients: { name: string; address: string }[];
}

function baseUrl(req: Request): string {
  return process.env.NEXT_PUBLIC_TRACK_URL ?? new URL(req.url).origin;
}

export async function POST(req: Request) {
  const user = await getAuthedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const svc = await createClient();
  if (!svc) {
    return NextResponse.json(
      { error: "Supabase not configured. Set NEXT_PUBLIC_SUPABASE_URL and the publishable key." },
      { status: 503 },
    );
  }

  let body: SendBody;
  try {
    body = (await req.json()) as SendBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { subject, html, recipients } = body;
  if (!subject || !html || !recipients?.length) {
    return NextResponse.json(
      { error: "subject, html, and at least one recipient are required." },
      { status: 400 },
    );
  }

  // Same address check compose/actions.ts applies, so both entry points agree
  // on what lands in `recipients.address`.
  const bad = recipients.find(
    (r) => !r?.address || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.address),
  );
  if (bad) {
    return NextResponse.json(
      { error: `"${bad.address ?? ""}" doesn't look like an email address.` },
      { status: 400 },
    );
  }

  const { data: email, error: emailErr } = await svc
    .from("emails")
    .insert({
      user_id: user.id,
      subject,
      status: "sent",
      conf: "none",
      // Pixel hits from the sender's own IP (compose render, previews) are
      // self-opens and get filtered by recordOpen.
      sender_ip: clientIp(req.headers),
    })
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
