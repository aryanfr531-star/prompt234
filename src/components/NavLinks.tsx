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
    <nav className="order-last w-full md:order-none md:w-auto flex items-center justify-between md:justify-center gap-1 sm:gap-2 border-t border-white/[0.06] pt-2 md:border-none md:pt-0">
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
            className={`relative inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              active
                ? "bg-white/10 text-white border border-white/[0.12]"
                : "text-slate-300 hover:bg-white/[0.06] hover:text-white border border-transparent"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
            {item.badge ? (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-500 px-1.5 text-xs font-bold text-slate-950">
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
