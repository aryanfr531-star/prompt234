"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Plus, ShieldAlert, FilePlus2, ChevronDown } from "lucide-react";

export function ReportMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--ink-strong)] px-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0f172a] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
      >
        <Plus className="h-4 w-4" />
        <span>Report</span>
        <ChevronDown className="h-3.5 w-3.5 text-white/80" />
      </button>

      {open ? (
        <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-2 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.18)] z-50 space-y-1">
          <Link
            href="/report/lost"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--ink)] hover:bg-[var(--lost-tint)] hover:text-[var(--lost-text)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
          >
            <ShieldAlert className="h-4 w-4 text-[var(--lost-text)]" />
            Report Lost
          </Link>
          <Link
            href="/report/found"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--ink)] hover:bg-[var(--found-tint)] hover:text-[var(--found-text)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
          >
            <FilePlus2 className="h-4 w-4 text-[var(--found-text)]" />
            Report Found
          </Link>
        </div>
      ) : null}
    </div>
  );
}
