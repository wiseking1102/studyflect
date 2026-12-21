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
    <header className="frosted sticky top-0 z-30 border-b border-black/[0.06]">
      <div className="mx-auto flex h-12 w-full max-w-6xl items-center justify-between gap-6 px-5 sm:h-13">
        <Link
          href="/"
          className="text-[1.0625rem] font-semibold tracking-[-0.02em] text-ink"
          aria-label={`${PRODUCT_NAME} home`}
        >
          {PRODUCT_NAME}
        </Link>
        <nav aria-label="Main" className="hidden flex-1 justify-center md:flex">
          <ul className="flex items-center gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="flex min-h-9 items-center rounded-full px-3.5 text-[0.8125rem] text-ink/80 transition-colors duration-200 hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ButtonLink href="/sign-up" size="sm" className="text-[0.8125rem]">
          Start free
        </ButtonLink>
      </div>
    </header>
  );
}
