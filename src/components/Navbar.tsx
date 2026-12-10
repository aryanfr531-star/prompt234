import Link from "next/link";
import { db } from "@/lib/db";
import { getActiveDemoUser } from "@/lib/active-user";
import { NavLinks } from "./NavLinks";
import { ReportMenu } from "./ReportMenu";
import { UserSwitcher } from "./UserSwitcher";

export async function Navbar() {
  const activeUser = await getActiveDemoUser();
  let unreadCount = 0;
  try {
    unreadCount = await db.notification.count({
      where: { userId: activeUser.id, read: false },
    });
  } catch {
    unreadCount = 0;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[rgba(251,249,244,0.8)] backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap md:flex-nowrap md:h-16 items-center justify-between gap-3 px-4 py-3 md:py-0 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--ink-strong)] text-sm font-bold text-white shadow-sm">
            SL
          </div>
          <span className="text-sm font-bold tracking-tight text-[var(--ink)] transition-colors duration-150 group-hover:text-[var(--ink-strong)]">
            SLEUTH
          </span>
        </Link>

        <NavLinks unreadCount={unreadCount} />

        <div className="flex items-center gap-2 shrink-0">
          <UserSwitcher initialUserId={activeUser.id} />
          <ReportMenu />
        </div>
      </div>
    </header>
  );
}
