"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ClipboardCheck,
  House,
  NotebookPen,
  UserRound,
} from "lucide-react";

const items = [
  { href: "/dashboard", label: "Home", icon: House },
  { href: "/practice", label: "Practise", icon: BookOpen },
  { href: "/mock", label: "Mock", icon: ClipboardCheck },
  { href: "/revision", label: "Review", icon: NotebookPen },
  { href: "/profile", label: "Profile", icon: UserRound },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Student sections"
      className="frosted-light fixed inset-x-0 bottom-0 z-30 border-t border-black/[0.06] pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-between px-2">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={[
                  "flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-[0.6875rem] font-medium transition-colors",
                  active ? "text-primary" : "text-ink-muted",
                ].join(" ")}
              >
                <item.icon aria-hidden="true" className="size-5" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function SideRail() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Student sections"
      className="sticky top-24 hidden self-start md:block"
    >
      <ul className="space-y-1">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={[
                  "flex min-h-11 items-center gap-3 rounded-full px-4 text-[0.9375rem] font-medium transition-colors",
                  active
                    ? "bg-primary-tint text-primary"
                    : "text-ink-muted hover:bg-surface hover:text-ink",
                ].join(" ")}
              >
                <item.icon aria-hidden="true" className="size-[1.15rem]" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
