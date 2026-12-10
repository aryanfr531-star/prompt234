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
    <div className="rounded-2xl border border-[#6d28d9]/20 bg-[var(--recovered-tint)] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-[var(--recovered-text)]" />
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--recovered-text)]">
            Courier Handover Dispatch
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <Link
            href="/notifications"
            className="inline-flex items-center gap-1 font-medium text-[var(--ink)] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
          >
            <Bell className="h-3.5 w-3.5" /> Alerts
          </Link>
          <Link
            href="/outbox"
            className="inline-flex items-center gap-1 font-medium text-[var(--match-text)] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
          >
            <Mail className="h-3.5 w-3.5" /> Outbox
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 text-xs">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 space-y-1">
          <span className="flex items-center gap-1.5 text-[var(--muted)]">
            <MapPin className="h-3.5 w-3.5" /> Suggested Handover Desk
          </span>
          <span className="block text-sm font-semibold text-[var(--ink)]">
            {handoverZone ?? "Central Library Help Counter"}
          </span>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 space-y-1">
          <span className="flex items-center gap-1.5 text-[var(--muted)]">
            <KeyRound className="h-3.5 w-3.5 text-[var(--recovered-text)]" /> Pickup Code
          </span>
          <span className="block text-sm font-bold tracking-wider text-[var(--recovered-text)]">
            {pickupCode ?? "PENDING"}
          </span>
        </div>
      </div>

      {error ? (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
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
            className="sleuth-input h-10 w-40 px-3 text-xs"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => advance("handed_over")}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--ink-strong)] px-4 text-xs font-semibold text-white hover:bg-[#0f172a] transition-all duration-150 disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <PackageCheck className="h-3.5 w-3.5" />}
            Mark Handed Over
          </button>
        </div>
      ) : status === "handed_over" ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-xs text-[var(--ink)] font-medium">
            Item handed over. Confirm receipt to close the case.
          </span>
          <button
            type="button"
            disabled={loading}
            onClick={() => advance("closed")}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--ink-strong)] px-4 text-xs font-semibold text-white hover:bg-[#0f172a] transition-all duration-150 disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
            Confirm Received &amp; Close
          </button>
        </div>
      ) : status === "closed" ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-semibold text-[var(--recovered-text)]">
          Case Closed — Item safely recovered and logged.
        </div>
      ) : null}
    </div>
  );
}
