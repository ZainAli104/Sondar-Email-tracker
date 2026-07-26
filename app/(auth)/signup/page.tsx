import type { Metadata } from "next";
import AuthForm from "../AuthForm";
import { signUp } from "../actions";

export const metadata: Metadata = {
  title: "Create account — Sondar",
};

export default function SignupPage() {
  return <AuthForm mode="signup" action={signUp} />;
}
