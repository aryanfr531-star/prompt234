"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Mail, Search, LayoutDashboard } from "lucide-react";

interface NavLinksProps {
  unreadCount: number;
}

export function NavLinks({ unreadCount }: NavLinksProps) {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/items", label: "Items", icon: Search },
    { href: "/notifications", label: "Alerts", icon: Bell, badge: unreadCount },
    { href: "/outbox", label: "Outbox", icon: Mail },
  ];

  return (
    <nav className="order-last w-full md:order-none md:w-auto flex items-center justify-between md:justify-center gap-1 sm:gap-2 border-t border-[var(--border)] pt-2 md:border-none md:pt-0">
      {links.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20 ${
              active
                ? "bg-[var(--card)] text-[var(--ink)] border border-[var(--border)] shadow-[0_1px_2px_rgba(15,23,42,0.06)]"
                : "text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[#1f2933]/[0.04] border border-transparent"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
            {item.badge ? (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--match-tint)] px-1.5 text-xs font-bold text-[var(--match-text)]">
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
