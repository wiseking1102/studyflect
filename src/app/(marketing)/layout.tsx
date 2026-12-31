import { getSettings } from "@/features/settings/server";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

export const revalidate = 60;

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { announcement } = await getSettings();
  return (
    <div className="flex min-h-dvh flex-col">
      {announcement ? <p className="bg-brand-deep px-4 py-2 text-center text-sm text-white">{announcement}</p> : null}
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
