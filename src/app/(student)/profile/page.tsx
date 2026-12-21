import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getProfileContext } from "@/features/auth/profile";
import { ButtonLink } from "@/components/ui/button";
import { INDEPENDENCE_NOTICE, SUPPORT_EMAIL } from "@/config/brand";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const profile = await getProfileContext();
  if (!profile) redirect("/sign-in");

  return (
    <div className="max-w-2xl space-y-8">
      <header>
        <h1 className="text-[1.75rem]">Your profile</h1>
        <p className="mt-2 text-ink-muted">{profile.email ?? "No email on file"}</p>
      </header>

      <section aria-labelledby="subjects">
        <h2 id="subjects" className="text-[1.375rem]">
          Your four subjects
        </h2>
        {profile.subjects.length === 0 ? (
          <p className="mt-2 text-ink-muted">No subjects chosen yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {profile.subjects.map((subject) => (
              <li key={subject.id} className="py-3 text-ink">
                {subject.name}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4">
          <ButtonLink href="/onboarding" variant="secondary">
            Change subjects
          </ButtonLink>
        </div>
      </section>

      <section aria-labelledby="privacy">
        <h2 id="privacy" className="text-[1.375rem]">
          Your data
        </h2>
        <p className="measure mt-2 text-ink-muted">
          We store your email, your subjects, your attempts and your revision
          list. We never ask for a NIN, biometrics or JAMB registration details.
        </p>
        <p className="measure mt-2 text-ink-muted">
          To delete your account and attempts, write to{" "}
          <Link href={`mailto:${SUPPORT_EMAIL}`} className="text-primary underline">
            {SUPPORT_EMAIL}
          </Link>
          . Check the{" "}
          <Link href="/privacy" className="text-primary underline">
            privacy notice
          </Link>{" "}
          for details.
        </p>
      </section>

      <p className="text-[0.8125rem] text-ink-muted">{INDEPENDENCE_NOTICE}</p>
    </div>
  );
}
