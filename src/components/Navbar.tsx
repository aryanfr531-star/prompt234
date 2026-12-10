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
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#070c18]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap md:flex-nowrap md:h-16 items-center justify-between gap-3 px-4 py-3 md:py-0 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.08] text-sm font-bold text-white">
            SL
          </div>
          <span className="text-sm font-bold tracking-tight text-white group-hover:text-slate-200 transition-colors">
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
