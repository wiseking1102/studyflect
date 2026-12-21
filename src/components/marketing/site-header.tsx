import Link from "next/link";
import { PRODUCT_NAME } from "@/config/brand";
import { ButtonLink } from "@/components/ui/button";

const links = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/help", label: "Help" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-page/95 backdrop-blur-[2px]">
      <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-ink"
          aria-label={`${PRODUCT_NAME} home`}
        >
          {PRODUCT_NAME}
        </Link>
        <nav aria-label="Main">
          <ul className="flex items-center gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="flex min-h-11 items-center rounded-[8px] px-3 text-sm text-ink-muted hover:bg-primary-tint hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ButtonLink href="/sign-up" size="md">
          Start free
        </ButtonLink>
      </div>
    </header>
  );
}
