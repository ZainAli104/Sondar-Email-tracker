"use server";

/*
 * Webhook endpoint management.
 *
 * All five actions resolve the user from the verified session (getAuthedUser →
 * getClaims), never from anything the client sends, and then write through the
 * session-bound client so the RLS policies in supabase/schema.sql are the thing
 * enforcing ownership rather than a filter we could forget.
 *
 * testFire is a real outbound POST, not a UI fake — it sends the same
 * per-provider payload shape lib/tracking/webhooks.ts sends on a live open, so
 * a passing test means the endpoint will actually accept real events.
 */

import { revalidatePath } from "next/cache";
import { WEBHOOK_KINDS, type WebhookKind } from "@/lib/data";
import { createClient, getAuthedUser } from "@/lib/supabase/server";

export interface ActionResult {
  error: string | null;
  ok?: boolean;
  /** Human-readable outcome for the test-fire row, e.g. "200 OK · 84ms". */
  detail?: string;
  /**
   * What the user typed, echoed back so a rejected submit can refill the form
   * instead of making them retype it.
   */
  values?: { name: string; url: string; kind: string; allowPrivate: boolean };
}

async function session() {
  const user = await getAuthedUser();
  if (!user) return null;
  const sb = await createClient();
  if (!sb) return null;
  return { sb, user };
}

/**
 * True for hosts on the loopback / link-local / RFC1918 ranges, plus the
 * hostname forms that conventionally resolve to them.
 *
 * This is a syntactic check only: a public DNS name can still resolve inward
 * (DNS rebinding), which is why the dispatcher stays non-following with a short
 * timeout rather than relying on this alone.
 */
function isPrivateHost(host: string): boolean {
  const h = host.toLowerCase().replace(/^\[|\]$/g, "");
  return (
    h === "localhost" ||
    h === "0.0.0.0" ||
    h === "::1" ||
    h.endsWith(".localhost") ||
    h.endsWith(".local") ||
    h.endsWith(".internal") ||
    /^127\./.test(h) ||
    /^10\./.test(h) ||
    /^192\.168\./.test(h) ||
    /^169\.254\./.test(h) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(h) ||
    /^fe80:/.test(h) ||
    /^f[cd][0-9a-f]{2}:/.test(h)
  );
}

/**
 * Reject anything that isn't a plain http(s) URL.
 *
 * Private-network addresses get a second look rather than a blanket ban:
 * Sondar is self-hosted, and pointing it at `n8n.local` or a LAN box is a
 * first-class use case (the shipped fixtures do exactly that). But the server
 * fetches these URLs on every tracked open, so an accidental internal address
 * is an SSRF foot-gun. The compromise is to make it deliberate — the caller
 * must pass `allowPrivate`, which the UI surfaces as an explicit checkbox.
 */
function validateUrl(raw: string, allowPrivate: boolean): string | null {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return "That doesn't look like a valid URL.";
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") {
    return "Webhook URLs must start with http:// or https://.";
  }
  if (!allowPrivate && isPrivateHost(u.hostname)) {
    return "That address is on a private network. Tick “this is on my own network” if that's intentional.";
  }
  return null;
}

function normalizeKind(raw: string): WebhookKind {
  return (WEBHOOK_KINDS as readonly string[]).includes(raw)
    ? (raw as WebhookKind)
    : "HTTP";
}

export async function createWebhook(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const name = String(formData.get("name") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  const kind = normalizeKind(String(formData.get("kind") ?? "HTTP"));
  const allowPrivate = formData.get("allowPrivate") === "on";
  const values = { name, url, kind, allowPrivate };

  const s = await session();
  if (!s) return { error: "You need to be signed in.", values };

  if (!name) return { error: "Give the endpoint a name.", values };
  if (!url) return { error: "Paste the endpoint URL.", values };

  const bad = validateUrl(url, allowPrivate);
  if (bad) return { error: bad, values };

  const { error } = await s.sb.from("webhooks").insert({
    user_id: s.user.id,
    name,
    kind,
    url,
    enabled: true,
  });

  if (error) return { error: error.message, values };

  revalidatePath("/dashboard/webhooks");
  return { error: null, ok: true };
}

export async function setWebhookEnabled(
  id: string,
  enabled: boolean,
): Promise<ActionResult> {
  const s = await session();
  if (!s) return { error: "You need to be signed in." };

  const { error } = await s.sb
    .from("webhooks")
    .update({ enabled })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/dashboard/webhooks");
  return { error: null, ok: true };
}

export async function deleteWebhook(id: string): Promise<ActionResult> {
  const s = await session();
  if (!s) return { error: "You need to be signed in." };

  const { error } = await s.sb.from("webhooks").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/dashboard/webhooks");
  return { error: null, ok: true };
}

/** The sample event a test-fire delivers, mirroring a real graded open. */
function testPayload(kind: string) {
  const text =
    '📨 Sondar test — "Webhook connectivity check" · high confidence';
  switch (kind) {
    case "Slack":
      return { text };
    case "Discord":
      return { content: text };
    default:
      return {
        event: "email.opened",
        confidence: "high",
        subject: "Webhook connectivity check",
        recipient: "test@sondar.local",
        detail: "Test fired from the Sondar dashboard",
        test: true,
      };
  }
}

export async function testFireWebhook(id: string): Promise<ActionResult> {
  const s = await session();
  if (!s) return { error: "You need to be signed in." };

  // Re-read the row rather than trusting a URL from the client — RLS makes this
  // both the ownership check and the source of the address we POST to.
  const { data: hook, error } = await s.sb
    .from("webhooks")
    .select("url,kind")
    .eq("id", id)
    .single();

  if (error || !hook) return { error: "Endpoint not found." };

  // The address cleared validation when it was saved, so a private host here
  // was already an explicit choice — only re-check the protocol.
  const bad = validateUrl(hook.url, true);
  if (bad) return { error: bad };

  const started = Date.now();
  try {
    const res = await fetch(hook.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Sondar-Webhook/1.0 (test)",
      },
      body: JSON.stringify(testPayload(hook.kind)),
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
    });
    const ms = Date.now() - started;
    return {
      error: res.ok ? null : `${res.status} ${res.statusText || "error"}`,
      ok: res.ok,
      detail: `${res.status} ${res.ok ? "OK" : res.statusText || "error"} · ${ms}ms`,
    };
  } catch (e) {
    const ms = Date.now() - started;
    const msg =
      e instanceof Error && e.name === "TimeoutError"
        ? "timed out after 8s"
        : e instanceof Error
          ? e.message
          : "request failed";
    return { error: msg, ok: false, detail: `failed · ${ms}ms` };
  }
}
