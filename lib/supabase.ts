import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/*
 * Two clients:
 *
 *  - getSupabase()      anon key, RLS-enforced. Safe for the browser/dashboard.
 *  - getServiceClient() service-role key, bypasses RLS. SERVER ONLY — used by
 *                       the tracking endpoints (/o, /c) to write open/click
 *                       events without an authenticated user session.
 *
 * Both return null until the corresponding env vars are set in .env.local, so
 * the app still builds and renders (against mock fixtures) before a real
 * backend is wired up.
 *
 * Env:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY
 *   SUPABASE_SERVICE_ROLE_KEY        (server-only; never expose to the client)
 */

let anonClient: SupabaseClient | null = null;
let serviceClient: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!anonClient) anonClient = createClient(url, key);
  return anonClient;
}

/**
 * Service-role client for server-side tracking writes. Bypasses row-level
 * security, so it must never be imported into client components. Returns null
 * until NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set.
 */
export function getServiceClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  if (!serviceClient) {
    serviceClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return serviceClient;
}
