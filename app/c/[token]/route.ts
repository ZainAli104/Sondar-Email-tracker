/*
 * Click-tracking redirect:  GET /c/<click_token>
 *
 * Every link in a tracked email is rewritten to point here. We record the
 * click (always high confidence — a deliberate human action), then 302 to the
 * real destination. If the token is unknown we send the user to the site root
 * rather than showing an error.
 */

import { NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";
import { recordClick } from "@/lib/tracking/record";
import { isSafeTarget } from "@/lib/tracking/inject";
import { clientIp } from "@/lib/tracking/tokens";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const svc = getServiceClient();

  let target: string | null = null;
  if (svc) {
    try {
      target = await recordClick(svc, token, {
        userAgent: req.headers.get("user-agent"),
        ip: clientIp(req.headers),
      });
    } catch (err) {
      console.error("[/c] record failed:", err);
    }
  }

  // Re-validate at redirect time, not just at write time: rows persisted before
  // the scheme check existed would otherwise still be honoured here. An unsafe
  // or unparseable target falls back to the site root.
  const dest =
    target && isSafeTarget(target) ? target : new URL("/", req.url).toString();
  return NextResponse.redirect(dest, 302);
}
