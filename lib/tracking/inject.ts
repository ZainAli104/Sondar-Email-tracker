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

export function injectTracking(
  html: string,
  baseUrl: string,
  pixelToken: string,
  mintClickToken: () => string,
): InjectResult {
  const links: InjectResult["links"] = [];
  const base = baseUrl.replace(/\/$/, "");

  const rewritten = html.replace(HREF_RE, (_match, url: string) => {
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
