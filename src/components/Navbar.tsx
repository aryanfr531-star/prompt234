import Link from "next/link";
import { Bell, Mail, Search, ShieldAlert, FilePlus2, LayoutDashboard } from "lucide-react";
import { db } from "@/lib/db";
import { getActiveDemoUser } from "@/lib/active-user";
import { UserSwitcher } from "./UserSwitcher";

export async function Navbar() {
  const activeUser = await getActiveDemoUser();
  let unreadCount = 0;
  try {
    unreadCount = await db.notification.count({
      where: { userId: activeUser.id, read: false },
    });
  } catch {
    // Before first DB push, gracefully default to 0
    unreadCount = 0;
  }

  const navLinks = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/items", label: "Items Board", icon: Search },
    { href: "/report/lost", label: "Report Lost", icon: ShieldAlert },
    { href: "/report/found", label: "Report Found", icon: FilePlus2 },
    { href: "/notifications", label: "Alerts", icon: Bell, badge: unreadCount },
    { href: "/outbox", label: "Outbox", icon: Mail },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070c18]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/15 text-amber-400 font-mono text-sm font-bold shadow-inner">
            SL
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-100 group-hover:text-amber-300 transition-colors">
                SLEUTH
              </span>
              <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-400 border border-amber-500/30">
                Campus AI
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Autonomous Lost &amp; Found Detective
            </p>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-1 sm:gap-1.5">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs sm:text-sm font-medium text-slate-300 hover:bg-slate-800/80 hover:text-amber-300 transition-colors"
              >
                <Icon className="h-4 w-4 text-slate-400" />
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-slate-950">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <UserSwitcher initialUserId={activeUser.id} />
      </div>
    </header>
  );
}
