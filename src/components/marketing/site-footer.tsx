import Link from "next/link";
import {
  INDEPENDENCE_NOTICE,
  LEGAL_ENTITY,
  PRODUCT_NAME,
} from "@/config/brand";

const groups = [
  {
    title: "Product",
    links: [
      { href: "/how-it-works", label: "How it works" },
      { href: "/pricing", label: "Pricing" },
      { href: "/help", label: "Help" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/refunds", label: "Refunds" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto w-full max-w-6xl px-4 py-12">
        <div className="grid gap-10 sm:grid-cols-3">
          <div>
            <p className="text-lg font-semibold text-ink">{PRODUCT_NAME}</p>
            <p className="measure mt-2 text-sm text-ink-muted">
              Practice built for the computer-based UTME. Every answer comes
              with an explanation and a next step.
            </p>
          </div>
          {groups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-sm font-semibold text-ink">{group.title}</h2>
              <ul className="mt-3 space-y-1">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex min-h-11 items-center text-sm text-ink-muted hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-10 border-t border-border pt-6">
          <p className="measure text-[0.8125rem] text-ink-muted">
            {INDEPENDENCE_NOTICE}
          </p>
          <p className="mt-2 text-[0.8125rem] text-ink-muted">
            {LEGAL_ENTITY}. Sample questions are original and fictional.
          </p>
        </div>
      </div>
    </footer>
  );
}
