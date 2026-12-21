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
    <div className="min-h-dvh pb-20 md:pb-0">
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex min-h-16 w-full max-w-5xl items-center justify-between gap-4 px-4">
          <Link href="/dashboard" className="text-lg font-semibold text-ink">
            {PRODUCT_NAME}
          </Link>
          <form action={signOutAction}>
            <button
              type="submit"
              className="min-h-11 rounded-[8px] px-3 text-sm text-ink-muted hover:bg-primary-tint hover:text-ink"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 md:grid-cols-[12rem_minmax(0,1fr)]">
        <SideRail />
        <main id="main" className="min-w-0">
          {children}
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
