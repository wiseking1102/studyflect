import type { Metadata } from "next";
import { AuthForm } from "../auth-form";
import { signUpAction } from "../actions";

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return <AuthForm mode="sign-up" action={signUpAction} />;
}
