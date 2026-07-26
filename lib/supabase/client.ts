/*
 * Browser Supabase client (publishable key, RLS-enforced).
 *
 * Used by client components that need an authenticated session — sign-in,
 * sign-up, and sign-out forms. Reads/writes the session cookies that
 * `proxy.ts` keeps refreshed, so a login here is immediately visible to
 * Server Components on the next navigation.
 *
 * Distinct from the older `lib/supabase.ts` singleton, which has no cookie
 * storage and therefore never carries a session.
 */

import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
