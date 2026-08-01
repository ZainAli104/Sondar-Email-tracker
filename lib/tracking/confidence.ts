/*
 * The honesty layer — Sondar's brand differentiator.
 *
 * When a tracking pixel fires we don't blindly report "opened". We inspect the
 * request and grade it, because mail clients and privacy proxies fetch images
 * in ways that are NOT a human reading the message:
 *
 *   - Apple Mail Privacy Protection (MPP): Apple prefetches every image through
 *     its own proxy the moment mail is delivered, from Apple-owned IPs, with a
 *     fixed user-agent. This inflates "opens" and is the single biggest source
 *     of false positives. We grade it "possible", never "high".
 *   - Gmail image proxy (GoogleImageProxy): Gmail caches images via
 *     googleusercontent.com. A load can be a genuine render OR a one-time
 *     prefetch on delivery. Gmail prefetches ONCE and then serves the cached
 *     copy, so a proxy load that arrives long after delivery is a real render —
 *     Gmail does not re-fetch an already-cached pixel on its own. We therefore
 *     grade a well-separated proxy load "high" and reserve "possible" for loads
 *     that land inside the delivery-prefetch window.
 *   - Self-opens: the sender viewing their own sent mail. Filtered out entirely
 *     when the request IP matches the known sender IP.
 *
 * Clicks are handled elsewhere and always graded "high" — a click is a
 * deliberate human action that proxies do not perform.
 *
 * This module is a pure function of its inputs so it can be unit-tested and
 * reasoned about in isolation.
 */

import type { Confidence } from "@/lib/data";

export interface GradeInput {
  userAgent: string | null;
  /** Requester IP, best-effort from proxy headers. */
  ip: string | null;
  /** ms between delivery (or send) and this pixel load; null if unknown. */
  msSinceDelivery: number | null;
  /** Known sender IP, to filter self-opens; null if unknown. */
  senderIp?: string | null;
  /**
   * ms since the previous recorded open for this recipient; null if this is the
   * first. A proxy load well separated from the last one is a fresh render
   * rather than a repeat of the same cache fill.
   */
  msSinceLastOpen?: number | null;
}

export interface GradeResult {
  conf: Confidence;
  /** Human-readable reason, surfaced in the timeline + confidence tooltip. */
  detail: string;
  /** True when the open should be discarded (self-open), not recorded. */
  ignore: boolean;
}

/** Loads arriving this quickly after delivery are treated as prefetch, not a read. */
const PREFETCH_WINDOW_MS = 10_000;

/**
 * A proxy load landing within this long of the previous open is treated as part
 * of the same render (retry / second pane), not an independently confirmed read.
 */
const REOPEN_WINDOW_MS = 60_000;

/**
 * Sondar's flow is generate → paste into Gmail → send, so the pixel goes live
 * minutes before the mail is actually delivered. Gmail's proxy fetches the
 * image once during that gap (compose display / delivery cache fill) from
 * Google IPs, which the sender-IP self-open filter cannot catch. A recipient
 * read is indistinguishable from that fill, so the FIRST proxy load inside
 * this window after generation stays "possible".
 */
const SEND_WINDOW_MS = 10 * 60_000;

const RE_APPLE_MPP = /\bMacintosh\b.*\bMail\b|\bMailPreview\b/i;
const RE_GOOGLE_PROXY = /GoogleImageProxy/i;
const RE_YAHOO_PROXY = /YahooMailProxy/i;

/**
 * Grade a pixel-open request. Pure — same inputs always yield the same result.
 */
export function gradeOpen(input: GradeInput): GradeResult {
  const ua = input.userAgent ?? "";

  // Self-open: sender loading their own message. Discard.
  if (input.ip && input.senderIp && input.ip === input.senderIp) {
    return { conf: "none", detail: "Self-open filtered", ignore: true };
  }

  // Apple Mail Privacy Protection — always a proxy prefetch, never a confirmed read.
  if (RE_APPLE_MPP.test(ua)) {
    return {
      conf: "possible",
      detail: "Apple Mail Privacy proxy · prefetch",
      ignore: false,
    };
  }

  // Google / Yahoo image proxies: distinguish an on-delivery prefetch from a
  // later, genuine render.
  if (RE_GOOGLE_PROXY.test(ua) || RE_YAHOO_PROXY.test(ua)) {
    const proxy = RE_GOOGLE_PROXY.test(ua) ? "Gmail image proxy" : "Yahoo mail proxy";
    if (input.msSinceDelivery !== null && input.msSinceDelivery < PREFETCH_WINDOW_MS) {
      return {
        conf: "possible",
        detail: `${proxy} · prefetch on delivery`,
        ignore: false,
      };
    }
    // First proxy load soon after generation: in the paste-into-Gmail flow
    // this is usually Gmail caching the image for compose/delivery, not a
    // recipient reading. Honest grade: possible.
    const isFirstOpen =
      input.msSinceLastOpen === null || input.msSinceLastOpen === undefined;
    if (
      isFirstOpen &&
      input.msSinceDelivery !== null &&
      input.msSinceDelivery < SEND_WINDOW_MS
    ) {
      return {
        conf: "possible",
        detail: `${proxy} · cache fill near send`,
        ignore: false,
      };
    }
    // A load closely trailing the previous one is part of the same render — a
    // single open can emit a small burst of requests (retries, multiple panes)
    // that must not count as separate confirmed reads.
    if (!isFirstOpen && input.msSinceLastOpen! < REOPEN_WINDOW_MS) {
      return { conf: "possible", detail: `${proxy} · cached load`, ignore: false };
    }
    // Past all ambiguity windows. The proxy hides the client, but it does not
    // spontaneously re-fetch a pixel it already cached — a load this far from
    // send and from the previous open means a human rendered the message.
    return { conf: "high", detail: `${proxy} · rendered`, ignore: false };
  }

  // A direct load from a real client, comfortably after delivery, is our
  // strongest open signal.
  if (input.msSinceDelivery === null || input.msSinceDelivery >= PREFETCH_WINDOW_MS) {
    return { conf: "high", detail: describeClient(ua), ignore: false };
  }

  // Direct load within the prefetch window — plausibly a client prefetch.
  return { conf: "possible", detail: "Loaded on delivery · unconfirmed", ignore: false };
}

/** Best-effort "Gmail on macOS · Chrome"-style description from a user-agent. */
function describeClient(ua: string): string {
  if (!ua) return "Opened";
  const os = /Macintosh/i.test(ua)
    ? "macOS"
    : /Windows/i.test(ua)
      ? "Windows"
      : /iPhone|iPad|iOS/i.test(ua)
        ? "iOS"
        : /Android/i.test(ua)
          ? "Android"
          : /Linux/i.test(ua)
            ? "Linux"
            : null;
  const browser = /Edg\//i.test(ua)
    ? "Edge"
    : /Chrome\//i.test(ua)
      ? "Chrome"
      : /Firefox\//i.test(ua)
        ? "Firefox"
        : /Safari\//i.test(ua)
          ? "Safari"
          : null;
  const parts = [os, browser].filter(Boolean);
  return parts.length ? `Opened · ${parts.join(" · ")}` : "Opened";
}
