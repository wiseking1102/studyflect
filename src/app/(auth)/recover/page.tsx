import type { Metadata } from "next";
import { AuthForm } from "../auth-form";
import { recoverAction } from "../actions";

export const metadata: Metadata = { title: "Recover account" };

export default function RecoverPage() {
  return <AuthForm mode="recover" action={recoverAction} />;
}
