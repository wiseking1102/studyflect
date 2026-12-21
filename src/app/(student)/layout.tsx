import Link from "next/link";
import { redirect } from "next/navigation";
import { PRODUCT_NAME } from "@/config/brand";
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
      <header className="frosted sticky top-0 z-30 border-b border-black/[0.06]">
        <div className="mx-auto flex h-12 w-full max-w-5xl items-center justify-between gap-4 px-5 sm:h-13">
          <Link
            href="/dashboard"
            className="text-[1.0625rem] font-semibold tracking-[-0.02em] text-ink"
          >
            {PRODUCT_NAME}
          </Link>
          <form action={signOutAction}>
            <button
              type="submit"
              className="min-h-9 rounded-full px-3.5 text-[0.8125rem] text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-5xl gap-10 px-5 py-8 sm:py-10 md:grid-cols-[11rem_minmax(0,1fr)]">
        <SideRail />
        <main id="main" className="min-w-0">
          {children}
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
