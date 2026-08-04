import type { Metadata } from "next";
import AuthForm from "../AuthForm";
import { signIn } from "../actions";
import Toast from "@/components/Toast";

export const metadata: Metadata = {
  title: "Sign in — Sondar",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; reason?: string }>;
}) {
  // Resolved here (not via useSearchParams) so the form is server-rendered.
  const { next, reason } = await searchParams;
  const safe = next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";

  // proxy.ts sets ?reason=auth when it bounces a signed-out visitor off a
  // protected route. Without this the redirect is silent and reads like a bug.
  const bounced = reason === "auth";

  return (
    <>
      {bounced && (
        <Toast
          tone="warn"
          message="Please sign in first to view your dashboard."
        />
      )}
      <AuthForm mode="login" action={signIn} next={safe} />
    </>
  );
}
