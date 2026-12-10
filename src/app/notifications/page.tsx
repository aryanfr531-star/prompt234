import { Suspense } from "react";
import Link from "next/link";
import { Bell, ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { getActiveDemoUser } from "@/lib/active-user";
import { MarkNotificationsRead } from "@/components/MarkNotificationsRead";

async function NotificationsContent() {
  const user = await getActiveDemoUser();
  const notifications = await db.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const hasUnread = notifications.some((n) => !n.read);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-[var(--ink)]">
            Alerts for {user.name}
          </h1>
          <p className="text-sm text-[var(--muted)]">
            In-app handover alerts sent by the Courier agent when ownership is verified.
          </p>
        </div>
        <MarkNotificationsRead hasUnread={hasUnread} />
      </div>

      {notifications.length === 0 ? (
        <div className="sleuth-card p-10 text-center space-y-2">
          <Bell className="mx-auto h-8 w-8 text-[var(--muted)]" />
          <p className="text-sm font-semibold text-[var(--ink)]">
            No alerts for {user.name} yet
          </p>
          <p className="text-xs text-[var(--muted)]">
            Verify ownership on a matched case to see Courier deliver pickup codes and handover
            instructions here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((n) => (
            <Link
              key={n.id}
              href={`/case/${n.itemId}`}
              className={`sleuth-card sleuth-card-hover block p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20 ${
                n.read ? "" : "border-[#0369a1]/30 bg-[var(--match-tint)]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {!n.read ? (
                    <span
                      className="h-2 w-2 rounded-full bg-[var(--match-text)]"
                      title="Unread"
                    />
                  ) : null}
                  <h2 className="text-sm font-semibold text-[var(--ink)]">{n.title}</h2>
                </div>
                <span className="text-xs text-[var(--muted)]" suppressHydrationWarning>
                  {new Date(n.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="mt-2 text-sm text-[var(--muted)] leading-relaxed">{n.message}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--match-text)]">
                Open Case File <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <Suspense
      fallback={
        <div className="sleuth-card p-8 text-sm text-[var(--muted)]">
          Loading alerts...
        </div>
      }
    >
      <NotificationsContent />
    </Suspense>
  );
}
