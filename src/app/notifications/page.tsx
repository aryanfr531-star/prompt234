import { Suspense } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { db } from "@/lib/db";
import { getActiveDemoUser } from "@/lib/active-user";

async function NotificationsContent() {
  const user = await getActiveDemoUser();
  const notifications = await db.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Alerts for {user.name}</h1>
          <p className="text-sm text-slate-400">
            In-app alerts sent by the Courier agent when ownership is verified.
          </p>
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center space-y-2">
          <Bell className="mx-auto h-8 w-8 text-slate-500" />
          <p className="text-sm font-medium text-slate-300">No alerts for {user.name} yet</p>
          <p className="text-xs text-slate-400">
            When a match is verified in Milestone 5, Courier will deliver notifications here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Link
              key={n.id}
              href={`/case/${n.itemId}`}
              className="block rounded-xl border border-slate-800 bg-[#0d1526]/90 p-4 hover:border-amber-500/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-amber-300">{n.title}</h2>
                <span className="text-xs text-slate-500">
                  {new Date(n.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-300">{n.message}</p>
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
        <div className="rounded-xl border border-slate-800 bg-[#0d1526]/60 p-8 text-sm text-slate-400">
          Loading alerts...
        </div>
      }
    >
      <NotificationsContent />
    </Suspense>
  );
}
