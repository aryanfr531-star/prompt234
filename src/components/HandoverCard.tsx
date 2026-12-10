"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, KeyRound, CheckCircle2, Loader2, Mail, Bell, PackageCheck } from "lucide-react";

interface HandoverCardProps {
  matchId: string;
  status: string;
  pickupCode: string | null;
  handoverZone: string | null;
}

export function HandoverCard({
  matchId,
  status,
  pickupCode,
  handoverZone,
}: HandoverCardProps) {
  const router = useRouter();
  const [codeInput, setCodeInput] = useState(pickupCode ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function advance(nextStatus: "handed_over" | "closed") {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/courier/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId,
          nextStatus,
          pickupCode: nextStatus === "handed_over" ? codeInput : undefined,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Status update failed.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Network error updating handover status.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-violet-400/35 bg-violet-500/10 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-violet-300" />
          <span className="text-xs font-semibold uppercase tracking-wide text-violet-200">
            Courier Handover Dispatch
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <Link href="/notifications" className="inline-flex items-center gap-1 text-slate-200 hover:text-white">
            <Bell className="h-3.5 w-3.5" /> Alerts
          </Link>
          <Link href="/outbox" className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200">
            <Mail className="h-3.5 w-3.5" /> Outbox
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 text-xs">
        <div className="rounded-xl border border-white/[0.08] bg-[#0d1526]/90 p-3 space-y-1">
          <span className="flex items-center gap-1.5 text-slate-400">
            <MapPin className="h-3.5 w-3.5 text-slate-300" /> Suggested Handover Desk
          </span>
          <span className="block text-sm font-semibold text-white">
            {handoverZone ?? "Central Library Help Counter"}
          </span>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#0d1526]/90 p-3 space-y-1">
          <span className="flex items-center gap-1.5 text-slate-400">
            <KeyRound className="h-3.5 w-3.5 text-violet-300" /> Pickup Code
          </span>
          <span className="block text-sm font-bold tracking-wider text-violet-200">
            {pickupCode ?? "PENDING"}
          </span>
        </div>
      </div>

      {error ? (
        <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
          {error}
        </p>
      ) : null}

      {status === "verified" ? (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <input
            type="text"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder="Confirm pickup code"
            className="h-10 w-40 rounded-xl border border-white/[0.12] bg-slate-950/80 px-3 text-xs text-white focus:border-violet-400 focus:outline-none"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => advance("handed_over")}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-violet-500 px-4 text-xs font-semibold text-white hover:bg-violet-400 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <PackageCheck className="h-3.5 w-3.5" />}
            Mark Handed Over
          </button>
        </div>
      ) : status === "handed_over" ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-xs text-slate-200 font-medium">
            Item handed over. Confirm receipt to close the case.
          </span>
          <button
            type="button"
            disabled={loading}
            onClick={() => advance("closed")}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-violet-500 px-4 text-xs font-semibold text-white hover:bg-violet-400 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
            Confirm Received &amp; Close
          </button>
        </div>
      ) : status === "closed" ? (
        <div className="rounded-xl border border-violet-400/30 bg-violet-500/15 px-3 py-2 text-xs font-semibold text-violet-200">
          Case Closed — Item safely recovered and logged.
        </div>
      ) : null}
    </div>
  );
}
