"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2, CheckCircle2, ArrowRight } from "lucide-react";

interface DemoSummary {
  seededItems: number;
  sonyMatches: number;
  sonyDecoysRejected: number;
  bottleMatches: number;
  bottleDecoysRejected: number;
  verifiedCaseId: string;
  pickupCode: string | null;
  handoverSpot: string | null;
}

export function RunDemoButton() {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [summary, setSummary] = useState<DemoSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleRunDemo() {
    setRunning(true);
    setError(null);
    setSummary(null);
    try {
      const res = await fetch("/api/demo/run", { method: "POST" });
      const data = (await res.json()) as {
        ok?: boolean;
        summary?: DemoSummary;
        error?: string;
      };
      if (!res.ok || !data.summary) {
        setError(data.error ?? "Demo run failed.");
      } else {
        setSummary(data.summary);
        router.refresh();
      }
    } catch {
      setError("Network error running demo.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-[13px] font-medium text-[var(--muted)]">
          Campus overview
        </p>
        <button
          type="button"
          onClick={handleRunDemo}
          disabled={running}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 text-sm font-semibold text-[var(--ink)] shadow-[var(--card-shadow)] hover:border-slate-300 hover:shadow-sm transition-all duration-150 disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
        >
          {running ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[var(--ink-strong)]" />
              Running...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 text-[var(--ink-strong)]" />
              Run Demo
            </>
          )}
        </button>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      ) : null}

      {summary ? (
        <div className="rounded-2xl border border-[#6d28d9]/20 bg-[var(--recovered-tint)] p-4 text-sm space-y-2">
          <div className="flex items-center gap-2 font-semibold text-[var(--recovered-text)]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Demo Complete: {summary.seededItems} items seeded, true matches scored, and{" "}
            {summary.sonyDecoysRejected + summary.bottleDecoysRejected} decoys rejected.
          </div>
          <p className="text-[13px] text-[var(--ink)]">
            Rahul’s charger verified end-to-end with pickup code{" "}
            <strong className="font-semibold">{summary.pickupCode}</strong> at{" "}
            <strong className="font-semibold">{summary.handoverSpot}</strong>.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href={`/case/${summary.verifiedCaseId}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--card)] border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--recovered-text)] hover:border-slate-300 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
            >
              Inspect Verified Case <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/case/lost-sony-headphones"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--card)] border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--match-text)] hover:border-slate-300 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
            >
              See Decoy Rejection + Quiz <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/outbox"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--card)] border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-slate-300 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
            >
              Open Outbox <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
