"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { DEMO_USERS } from "@/lib/demo-users";
import { ChevronDown, Check } from "lucide-react";

export function UserSwitcher({ initialUserId }: { initialUserId: string }) {
  const router = useRouter();
  const [userId, setUserId] = useState(initialUserId);
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);

  const activeUser = DEMO_USERS.find((u) => u.id === userId) ?? DEMO_USERS[0];

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  async function selectUser(nextId: string) {
    setUserId(nextId);
    setOpen(false);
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
    <div className="relative" ref={ref}>
      <button
        type="button"
        disabled={isPending}
        onClick={() => setOpen((v) => !v)}
        aria-label="Switch demo user"
        aria-expanded={open}
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-2.5 text-sm font-medium text-[var(--ink)] shadow-[var(--card-shadow)] hover:border-slate-300 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f1f5f9] text-xs font-bold text-[var(--ink)]">
          {activeUser.name.slice(0, 1)}
        </span>
        <span className="hidden sm:inline">{activeUser.name}</span>
        <ChevronDown className="h-3.5 w-3.5 text-[var(--muted)]" />
      </button>

      {open ? (
        <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-2 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.18)] z-50 space-y-1">
          <p className="px-2.5 py-1 text-xs font-semibold text-[var(--muted)]">
            Demo Student
          </p>
          {DEMO_USERS.map((u) => {
            const selected = u.id === userId;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => selectUser(u.id)}
                className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20 ${
                  selected
                    ? "bg-[#f1f5f9] text-[var(--ink)] font-semibold"
                    : "text-[var(--muted)] hover:bg-[#f8fafc] hover:text-[var(--ink)]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e2e8f0] text-xs font-bold text-[var(--ink)]">
                    {u.name.slice(0, 1)}
                  </span>
                  <span>
                    {u.name}{" "}
                    <span className="text-xs font-normal text-[var(--muted)]">
                      ({u.role})
                    </span>
                  </span>
                </span>
                {selected ? (
                  <Check className="h-3.5 w-3.5 text-[var(--match-text)]" />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
