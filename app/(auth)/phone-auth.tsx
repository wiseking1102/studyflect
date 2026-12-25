"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FieldError, FieldHint, Input, Label } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";
import { normalizePhoneNumber } from "@/lib/validation/phone";

type Props = { mode: "sign-in" | "sign-up"; next?: string };

function getPhoneSendErrorMessage(error: { code?: string; status?: number }) {
  switch (error.code) {
    case "phone_provider_disabled":
      return "Phone sign-in is disabled in StudyFlect's Supabase settings. Enable the Phone provider under Authentication > Sign In / Providers.";
    case "sms_send_failed":
      return "Supabase could not deliver the SMS. The SMS provider is missing or its credentials or sender settings are invalid. Configure a provider under Supabase Authentication > Sign In / Providers > Phone.";
    case "over_sms_send_rate_limit":
      return "Too many verification messages have been requested. Wait a little before trying again.";
    case "over_request_rate_limit":
      return "Too many sign-in attempts have been made from this connection. Wait a few minutes and try again.";
    case "invalid_phone":
      return "That phone number was rejected. Enter it in international format, for example +2348012345678.";
    default:
      if (error.status === 429) {
        return "Too many verification attempts. Wait a few minutes before trying again.";
      }
      return "We couldn't send the verification code. Check that the number is correct and that StudyFlect's SMS provider is configured.";
  }
}

export function PhoneAuth({ mode, next }: Props) {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [verifiedPhone, setVerifiedPhone] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function sendCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const normalized = normalizePhoneNumber(phone);
    if (!normalized) {
      setError("Enter a valid phone number, e.g. 08012345678 or +2348012345678.");
      return;
    }
    if (!isSupabaseConfigured) {
      setError("Phone sign-in is not configured for this environment yet.");
      return;
    }
    setPending(true);
    try {
      const supabase = createClient();
      const { error: sendError } = await supabase.auth.signInWithOtp({
        phone: normalized,
        options: { shouldCreateUser: mode === "sign-up" },
      });
      if (sendError) {
        setError(getPhoneSendErrorMessage(sendError));
        return;
      }
      setVerifiedPhone(normalized);
      setMessage("A verification code has been sent to " + normalized + ". It expires shortly.");
    } catch {
      setError("We couldn't contact the verification service. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!verifiedPhone || !/^[0-9]{6}$/.test(otp)) {
      setError("Enter the six-digit code sent to your phone.");
      return;
    }
    setPending(true);
    try {
      const supabase = createClient();
      const { error: verifyError } = await supabase.auth.verifyOtp({
        phone: verifiedPhone,
        token: otp,
        type: "sms",
      });
      if (verifyError) {
        setError(verifyError.code === "otp_expired"
          ? "That code has expired. Request a new verification code."
          : "That code is incorrect or has expired. Check it and try again.");
        return;
      }
      router.replace(mode === "sign-up" ? "/onboarding" : (next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard"));
      router.refresh();
    } catch {
      setError("We couldn't verify the code. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      {!verifiedPhone ? (
        <form onSubmit={sendCode} className="space-y-4">
          <div>
            <Label htmlFor="phone">Phone number</Label>
            <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="08012345678" value={phone} onChange={(event) => setPhone(event.target.value)} required className="mt-1.5" />
            <FieldHint>We will send a one-time verification code by SMS. Nigerian numbers are accepted in local or +234 format.</FieldHint>
          </div>
          {error ? <FieldError>{error}</FieldError> : null}
          <Button type="submit" size="lg" block disabled={pending} className="mt-2">{pending ? "Sending code..." : "Send verification code"}</Button>
        </form>
      ) : (
        <form onSubmit={verifyCode} className="space-y-4">
          <div>
            <Label htmlFor="otp">6-digit verification code</Label>
            <Input id="otp" name="otp" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="123456" value={otp} onChange={(event) => setOtp(event.target.value.replace(/[^0-9]/g, "").slice(0, 6))} required className="mt-1.5 tracking-[0.3em]" />
            <FieldHint>{"Sent to " + verifiedPhone + ". Check your SMS inbox."}</FieldHint>
          </div>
          {error ? <FieldError>{error}</FieldError> : null}
          {message ? <Notice tone="success">{message}</Notice> : null}
          <Button type="submit" size="lg" block disabled={pending || otp.length !== 6}>{pending ? "Verifying..." : "Verify and continue"}</Button>
          <button type="button" className="w-full text-sm text-primary hover:underline" onClick={() => { setVerifiedPhone(null); setOtp(""); setError(""); setMessage(""); }}>Change number or resend code</button>
        </form>
      )}
    </div>
  );
}
