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
    <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            Courier Handover Dispatch
          </span>
        </div>
        <div className="flex items-center gap-3 text-[11px]">
          <Link href="/notifications" className="inline-flex items-center gap-1 text-amber-300 hover:underline">
            <Bell className="h-3 w-3" /> Alerts
          </Link>
          <Link href="/outbox" className="inline-flex items-center gap-1 text-sky-300 hover:underline">
            <Mail className="h-3 w-3" /> Email/WhatsApp Outbox
          </Link>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 text-xs">
        <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-3">
          <span className="flex items-center gap-1 text-slate-400">
            <MapPin className="h-3.5 w-3.5 text-amber-400" /> Suggested Handover Desk
          </span>
          <span className="mt-1 block font-semibold text-slate-100">
            {handoverZone ?? "Central Library Help Counter"}
          </span>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-3">
          <span className="flex items-center gap-1 text-slate-400">
            <KeyRound className="h-3.5 w-3.5 text-emerald-400" /> Pickup Code
          </span>
          <span className="mt-1 block font-mono text-base font-bold tracking-wider text-emerald-300">
            {pickupCode ?? "PENDING"}
          </span>
        </div>
      </div>

      {error ? (
        <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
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
            className="w-36 rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-1.5 font-mono text-xs text-slate-100 focus:border-emerald-400 focus:outline-none"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => advance("handed_over")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <PackageCheck className="h-3.5 w-3.5" />}
            Mark Handed Over
          </button>
        </div>
      ) : status === "handed_over" ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-xs text-cyan-300 font-medium">
            Item handed over! Confirm receipt to close the case.
          </span>
          <button
            type="button"
            disabled={loading}
            onClick={() => advance("closed")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 transition-colors disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
            Confirm Received &amp; Close Case
          </button>
        </div>
      ) : status === "closed" ? (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200">
          Case Closed — Item safely recovered and logged!
        </div>
      ) : null}
    </div>
  );
}
