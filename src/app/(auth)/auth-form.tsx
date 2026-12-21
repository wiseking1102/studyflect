"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import type { AuthState } from "./actions";

type Props = {
  mode: "sign-in" | "sign-up" | "recover";
  action: (state: AuthState, formData: FormData) => Promise<AuthState>;
  next?: string;
};

const copy = {
  "sign-in": {
    title: "Sign in",
    submit: "Sign in",
    password: "Password",
    footer: (
      <>
        New here?{" "}
        <Link href="/sign-up" className="text-primary underline">
          Create an account
        </Link>
      </>
    ),
  },
  "sign-up": {
    title: "Create your account",
    submit: "Create account",
    password: "Password (at least 8 characters)",
    footer: (
      <>
        Already have an account?{" "}
        <Link href="/sign-in" className="text-primary underline">
          Sign in
        </Link>
      </>
    ),
  },
  recover: {
    title: "Recover your account",
    submit: "Send recovery link",
    password: "",
    footer: (
      <Link href="/sign-in" className="text-primary underline">
        Back to sign in
      </Link>
    ),
  },
} as const;

export function AuthForm({ mode, action, next }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const text = copy[mode];

  return (
    <div>
      <h1 className="text-[1.75rem]">{text.title}</h1>
      <p className="mt-2 text-sm text-ink-muted">
        {mode === "sign-up"
          ? "We ask for an email and a password. Nothing else."
          : mode === "recover"
            ? "Enter the email on your account. We send a link, never the password."
            : "Use the email and password you signed up with."}
      </p>

      <form action={formAction} className="mt-6 space-y-4" noValidate>
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            className="mt-1"
          />
        </div>
        {mode !== "recover" ? (
          <div>
            <Label htmlFor="password">{text.password}</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
              minLength={8}
              required
              className="mt-1"
            />
          </div>
        ) : null}

        {state.error ? <FieldError>{state.error}</FieldError> : null}
        {state.message ? (
          <Notice tone="success">{state.message}</Notice>
        ) : null}

        <Button type="submit" block disabled={pending}>
          {pending ? "Working" : text.submit}
        </Button>
      </form>

      <div className="mt-6 space-y-3 text-sm text-ink-muted">
        <p>{text.footer}</p>
        {mode === "sign-in" ? (
          <p>
            <Link href="/recover" className="text-primary underline">
              Forgot your password?
            </Link>
          </p>
        ) : null}
        {mode === "sign-up" ? (
          <p>
            By creating an account you accept the{" "}
            <Link href="/terms" className="text-primary underline">
              terms
            </Link>{" "}
            and the{" "}
            <Link href="/privacy" className="text-primary underline">
              privacy notice
            </Link>
            . These are drafts until legal review finishes.
          </p>
        ) : null}
      </div>
    </div>
  );
}
