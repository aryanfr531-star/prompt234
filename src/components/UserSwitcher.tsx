"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { DEMO_USERS } from "@/lib/demo-users";
import { UserCheck } from "lucide-react";

export function UserSwitcher({ initialUserId }: { initialUserId: string }) {
  const router = useRouter();
  const [userId, setUserId] = useState(initialUserId);
  const [isPending, startTransition] = useTransition();

  async function handleChange(nextId: string) {
    setUserId(nextId);
    await fetch("/api/demo-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: nextId }),
    });
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <label className="flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 text-xs text-slate-200 shadow-sm">
      <UserCheck className="h-3.5 w-3.5 text-amber-400 shrink-0" />
      <span className="hidden sm:inline text-slate-400">Demo User:</span>
      <select
        aria-label="Switch demo user"
        value={userId}
        disabled={isPending}
        onChange={(e) => handleChange(e.target.value)}
        className="bg-transparent font-medium text-amber-300 focus:outline-none cursor-pointer"
      >
        {DEMO_USERS.map((u) => (
          <option key={u.id} value={u.id} className="bg-slate-900 text-slate-100">
            {u.name} ({u.role})
          </option>
        ))}
      </select>
    </label>
  );
}
