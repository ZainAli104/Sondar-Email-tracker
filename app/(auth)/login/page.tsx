import type { Metadata } from "next";
import AuthForm from "../AuthForm";
import { signIn } from "../actions";

export const metadata: Metadata = {
  title: "Sign in — Sondar",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  // Resolved here (not via useSearchParams) so the form is server-rendered.
  const { next } = await searchParams;
  const safe = next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";

  return <AuthForm mode="login" action={signIn} next={safe} />;
}
