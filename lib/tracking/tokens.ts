/*
 * Opaque tracking tokens + request helpers shared by the /o and /c endpoints.
 *
 * Tokens are URL-safe random strings with a short prefix so a glance at a log
 * line tells you what kind of token it is. They carry no data themselves — the
 * mapping to (email, recipient, link) lives in the database.
 */

import { randomBytes } from "node:crypto";

function rand(bytes = 18): string {
  return randomBytes(bytes).toString("base64url");
}

export function pixelToken(): string {
  return `px_${rand()}`;
}

export function clickToken(): string {
  return `ck_${rand()}`;
}

/** 1×1 fully transparent GIF, served as the tracking pixel body. */
export const TRANSPARENT_GIF = Buffer.from(
  "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
  "base64",
);

/** No-cache headers so a re-render re-fetches the pixel (each open re-fires). */
export const PIXEL_HEADERS: Record<string, string> = {
  "Content-Type": "image/gif",
  "Cache-Control": "no-store, no-cache, must-revalidate, private, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
};

/** Best-effort client IP from common proxy headers. */
export function clientIp(headers: Headers): string | null {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return headers.get("x-real-ip");
}
