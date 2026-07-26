"use server";

/*
 * Auth server actions for the login / signup forms.
 *
 * Each returns a plain `{ error }` object rather than throwing, so the forms
 * can render an inline message via useActionState. On success they redirect —
 * note redirect() throws internally, so it must sit outside any try/catch.
 */

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface AuthState {
  error: string | null;
  notice?: string | null;
}

/** Only allow relative in-app paths, so `?next=` can't be used as an open redirect. */
function safeNext(next: FormDataEntryValue | null): string {
  const raw = typeof next === "string" ? next : "";
  return raw.startsWith("/") && !raw.startsWith("//") ? raw : "/dashboard";
}

function readCredentials(formData: FormData) {
  return {
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  };
}

export async function signIn(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const { email, password } = readCredentials(formData);
  const next = safeNext(formData.get("next"));

  if (!email || !password) {
    return { error: "Enter both your email and password." };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { error: "Supabase isn't configured. Set the keys in .env.local." };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  redirect(next);
}

export async function signUp(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const { email, password } = readCredentials(formData);

  if (!email || !password) {
    return { error: "Enter both your email and password." };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { error: "Supabase isn't configured. Set the keys in .env.local." };
  }

  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { error: error.message };

  // When email confirmation is on, no session is returned — tell the truth
  // rather than redirecting to a dashboard they can't yet see.
  if (!data.session) {
    return {
      error: null,
      notice: `Check ${email} for a confirmation link to finish signing up.`,
    };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
