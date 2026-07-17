import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/*
 * Two clients:
 *
 *  - getSupabase()      publishable key, RLS-enforced. Safe for the
 *                       browser/dashboard.
 *  - getServiceClient() secret key, bypasses RLS. SERVER ONLY — used by the
 *                       tracking endpoints (/o, /c) to write open/click events
 *                       without an authenticated user session.
 *
 * Both return null until the corresponding env vars are set, so the app still
 * builds and renders (against mock fixtures) before a real backend is wired up.
 *
 * Keys — this project uses Supabase's new API key system (sb_publishable_… /
 * sb_secret_…), which replaces the legacy anon / service_role JWT keys. See
 * https://github.com/orgs/supabase/discussions/29260. The new keys drop into
 * the same createClient() call. Legacy env var names are still read as a
 * fallback so an older .env keeps working.
 *
 * Env:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY   (new; browser-safe, must be public)
 *   SUPABASE_SECRET_KEY                     (new; server-only, never exposed)
 *
 *   Legacy fallbacks (deprecated):
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY
 *   SUPABASE_SERVICE_ROLE_KEY
 */

let anonClient: SupabaseClient | null = null;
let serviceClient: SupabaseClient | null = null;

/**
 * Browser/dashboard client. Uses the publishable key, which is RLS-enforced and
 * safe to ship to the client. Because it must be readable in the browser, the
 * env var carries the NEXT_PUBLIC_ prefix. Returns null until the URL and a
 * publishable (or legacy anon) key are set.
 */
export function getSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!anonClient) anonClient = createClient(url, key);
  return anonClient;
}

/**
 * Server-side client for tracking writes. Uses the secret key, which bypasses
 * row-level security, so it must never be imported into client components — the
 * env var has no NEXT_PUBLIC_ prefix and is only available server-side. Returns
 * null until the URL and a secret (or legacy service_role) key are set.
 */
export function getServiceClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  if (!serviceClient) {
    serviceClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return serviceClient;
}
