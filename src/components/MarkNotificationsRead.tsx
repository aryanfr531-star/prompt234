"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck } from "lucide-react";

export function MarkNotificationsRead({ hasUnread }: { hasUnread: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  if (!hasUnread) return null;

  async function markAll() {
    setLoading(true);
    await fetch("/api/notifications/read", { method: "POST" });
    router.refresh();
    setLoading(false);
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={markAll}
      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 text-xs font-semibold text-[var(--ink)] shadow-[var(--card-shadow)] hover:border-slate-300 transition-all duration-150 disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
    >
      <CheckCheck className="h-3.5 w-3.5" />
      Mark All Read
    </button>
  );
}
