import Link from "next/link";
import { Crown, LogOut } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/server";
import { BottomNav, SideRail } from "@/components/student/app-nav";
import { signOutAction } from "@/app/(auth)/actions";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  return (
    <div className="min-h-dvh bg-page pb-24 md:pb-0">
      <header className="sticky top-0 z-30 border-b-4 border-[var(--cover-amber)] bg-brand-deep">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-4">
          <Link
            href="/dashboard"
            className="text-[1.0625rem] font-semibold tracking-[-0.02em] text-ink"
          ><Logo tone="light" /></Link>
          <div className="flex items-center gap-1">
            <Link href="/upgrade" aria-label="Pro plan" title="Pro plan" className="grid size-12 place-items-center rounded-full text-white hover:bg-brand-night">
              <Crown aria-hidden="true" className="size-5" />
            </Link>
            <form action={signOutAction}>
              <button type="submit" aria-label="Sign out" title="Sign out" className="grid size-12 place-items-center rounded-full text-white hover:bg-brand-night">
                <LogOut aria-hidden="true" className="size-5" />
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-5xl gap-10 px-5 py-8 sm:py-10 md:grid-cols-[3rem_minmax(0,1fr)]">
        <SideRail />
        <main id="main" className="min-w-0">
          {children}
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
