/*
 * Server-side Supabase client bound to the request's session cookies.
 *
 * This is what makes the dashboard show *real* data: it forwards the signed-in
 * user's JWT with every PostgREST request, so `auth.uid()` resolves inside RLS
 * policies and the ownership predicates in supabase/schema.sql actually match
 * rows. The old `getSupabase()` singleton sent no session at all, so
 * `auth.uid()` was null and every policy filtered everything out.
 *
 * Auth guidance (per Supabase docs): never trust `getSession()` on the server —
 * it does not revalidate the token. Use `getClaims()`, which verifies the JWT
 * signature against the project's published keys. `getAuthedUser()` wraps that.
 */

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function createClient(): Promise<SupabaseClient | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component, which cannot write cookies.
          // proxy.ts refreshes the session instead, so this is safe to ignore.
        }
      },
    },
  });
}

export interface AuthedUser {
  id: string;
  email: string;
}

/**
 * Verified current user, or null. Uses getClaims() (signature-verified) rather
 * than getSession(), so the result is safe to use for authorization.
 */
export async function getAuthedUser(): Promise<AuthedUser | null> {
  const sb = await createClient();
  if (!sb) return null;

  const { data, error } = await sb.auth.getClaims();
  if (error || !data?.claims) return null;

  const claims = data.claims as { sub?: string; email?: string };
  if (!claims.sub) return null;

  return { id: claims.sub, email: claims.email ?? "" };
}
