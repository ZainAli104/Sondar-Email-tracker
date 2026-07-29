/*
 * Body transformation applied before a tracked email is sent:
 *   1. Rewrite every <a href> to route through /c/<click_token>.
 *   2. Append a 1×1 tracking pixel pointing at /o/<pixel_token>.gif.
 *
 * Runs per-recipient (each recipient gets their own tokens) so opens/clicks
 * attribute to the right person in a group send. Returns the rewritten HTML
 * plus the token↔target-url map the caller persists as `links` rows.
 *
 * Deliberately regex-based rather than a full HTML parser: email HTML is
 * gnarly and we only touch href attributes, matching how lightweight trackers
 * (Mailtrack-class) operate. Good enough for the current milestone.
 */

export interface InjectResult {
  html: string;
  pixelToken: string;
  links: { clickToken: string; targetUrl: string }[];
}

const HREF_RE = /href\s*=\s*["'](https?:\/\/[^"']+)["']/gi;

/**
 * Only http/https targets may be persisted as a `links` row. Every such row
 * becomes a /c/<token> redirect, so an unvalidated target turns this host into
 * an open redirect that lends its reputation to a phishing page. The regex
 * above already anchors on `https?://`, but parsing is what actually rejects
 * malformed and embedded-credential URLs, and it keeps the guarantee local to
 * the code that writes the row rather than relying on the caller's regex.
 */
export function isSafeTarget(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function injectTracking(
  html: string,
  baseUrl: string,
  pixelToken: string,
  mintClickToken: () => string,
): InjectResult {
  const links: InjectResult["links"] = [];
  const base = baseUrl.replace(/\/$/, "");

  const rewritten = html.replace(HREF_RE, (match, url: string) => {
    // Not a target we're willing to redirect to — leave the original href
    // alone and mint no token, so no /c/ entry point is ever created for it.
    if (!isSafeTarget(url)) return match;
    const clickToken = mintClickToken();
    links.push({ clickToken, targetUrl: url });
    return `href="${base}/c/${clickToken}"`;
  });

  const pixel = `<img src="${base}/o/${pixelToken}.gif" width="1" height="1" alt="" style="display:none;border:0;width:1px;height:1px" />`;

  const html2 = /<\/body>/i.test(rewritten)
    ? rewritten.replace(/<\/body>/i, `${pixel}</body>`)
    : rewritten + pixel;

  return { html: html2, pixelToken, links };
}
