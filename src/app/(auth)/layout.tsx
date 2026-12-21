import Link from "next/link";
import { INDEPENDENCE_NOTICE, PRODUCT_NAME } from "@/config/brand";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center px-4">
          <Link href="/" className="text-lg font-semibold text-ink">
            {PRODUCT_NAME}
          </Link>
        </div>
      </header>
      <main id="main" className="flex flex-1 items-start justify-center px-4 py-10">
        <div className="w-full max-w-md">{children}</div>
      </main>
      <footer className="border-t border-border">
        <p className="mx-auto w-full max-w-3xl px-4 py-6 text-[0.8125rem] text-ink-muted">
          {INDEPENDENCE_NOTICE}
        </p>
      </footer>
    </div>
  );
}
