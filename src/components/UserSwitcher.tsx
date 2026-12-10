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
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0d1526] px-2.5 text-sm font-medium text-slate-200 hover:border-white/20 transition-colors cursor-pointer"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-slate-100">
          {activeUser.name.slice(0, 1)}
        </span>
        <span className="hidden sm:inline">{activeUser.name}</span>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
      </button>

      {open ? (
        <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-white/[0.08] bg-[#0d1526] p-2 shadow-xl z-50 space-y-1">
          <p className="px-2.5 py-1 text-xs font-semibold text-slate-400">
            Demo Student
          </p>
          {DEMO_USERS.map((u) => {
            const selected = u.id === userId;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => selectUser(u.id)}
                className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                  selected
                    ? "bg-white/10 text-white font-semibold"
                    : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-slate-100">
                    {u.name.slice(0, 1)}
                  </span>
                  <span>
                    {u.name}{" "}
                    <span className="text-xs font-normal text-slate-400">
                      ({u.role})
                    </span>
                  </span>
                </span>
                {selected ? <Check className="h-3.5 w-3.5 text-sky-400" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
