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
      <button
        type="button"
        onClick={handleRunDemo}
        disabled={running}
        className="inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-400/15 px-4 py-2.5 text-sm font-semibold text-amber-200 hover:bg-amber-400/25 transition-colors disabled:opacity-60 cursor-pointer"
      >
        {running ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-amber-300" />
            Running All 4 Agents...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 text-amber-300" />
            Run Demo Pipeline
          </>
        )}
      </button>

      {error ? (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
          {error}
        </div>
      ) : null}

      {summary ? (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4 text-xs space-y-2.5">
          <div className="flex items-center gap-2 font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Demo Complete: {summary.seededItems} items seeded • True matches scored •{" "}
            {summary.sonyDecoysRejected + summary.bottleDecoysRejected} decoys rejected!
          </div>
          <p className="text-slate-300">
            Rahul’s charger was verified end-to-end with pickup code{" "}
            <strong className="font-mono text-emerald-300">{summary.pickupCode}</strong> at{" "}
            <strong className="text-slate-100">{summary.handoverSpot}</strong>.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href={`/case/${summary.verifiedCaseId}`}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1 font-semibold text-emerald-200 hover:bg-emerald-500/30"
            >
              Inspect Verified Case <ArrowRight className="h-3 w-3" />
            </Link>
            <Link
              href="/case/lost-sony-headphones"
              className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 border border-amber-500/40 px-2.5 py-1 font-semibold text-amber-200 hover:bg-amber-500/30"
            >
              Try Live Quiz + See Decoy Rejected <ArrowRight className="h-3 w-3" />
            </Link>
            <Link
              href="/outbox"
              className="inline-flex items-center gap-1 rounded-lg bg-sky-500/20 border border-sky-500/40 px-2.5 py-1 font-semibold text-sky-200 hover:bg-sky-500/30"
            >
              Open Simulated Outbox <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
