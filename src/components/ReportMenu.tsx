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
        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/10 px-3.5 text-sm font-semibold text-white hover:bg-white/[0.16] transition-colors cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>Report</span>
        <ChevronDown className="h-3.5 w-3.5 text-slate-300" />
      </button>

      {open ? (
        <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-white/[0.08] bg-[#0d1526] p-2 shadow-xl z-50 space-y-1">
          <Link
            href="/report/lost"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-200 hover:bg-amber-500/15 hover:text-amber-300 transition-colors"
          >
            <ShieldAlert className="h-4 w-4 text-amber-400" />
            Report Lost
          </Link>
          <Link
            href="/report/found"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-300 transition-colors"
          >
            <FilePlus2 className="h-4 w-4 text-emerald-400" />
            Report Found
          </Link>
        </div>
      ) : null}
    </div>
  );
}
