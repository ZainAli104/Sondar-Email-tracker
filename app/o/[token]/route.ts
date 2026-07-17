/*
 * Open-tracking pixel:  GET /o/<pixel_token>.gif
 *
 * The mail client fetches this 1×1 GIF when it renders the email. We record a
 * (graded) open, then always return the transparent pixel — the response is
 * identical whether or not tracking succeeded, so a broken backend never shows
 * a broken image to the recipient.
 */

import { NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";
import { recordOpen } from "@/lib/tracking/record";
import { PIXEL_HEADERS, TRANSPARENT_GIF, clientIp } from "@/lib/tracking/tokens";

// Tracking hits must never be cached or statically optimized.
export const dynamic = "force-dynamic";

function pixel() {
  return new NextResponse(new Uint8Array(TRANSPARENT_GIF), {
    status: 200,
    headers: PIXEL_HEADERS,
  });
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  // URLs end in ".gif" for mail-client compatibility; strip the extension.
  const pixelToken = token.replace(/\.gif$/i, "");

  const svc = getServiceClient();
  if (svc) {
    try {
      await recordOpen(svc, pixelToken, {
        userAgent: req.headers.get("user-agent"),
        ip: clientIp(req.headers),
      });
    } catch (err) {
      console.error("[/o] record failed:", err);
    }
  }

  return pixel();
}
