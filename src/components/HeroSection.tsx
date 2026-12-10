"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Workflow,
  ShieldAlert,
  FilePlus2,
  Sparkles,
  Loader2,
  CheckCircle2,
  ArrowRight,
  ArrowDown,
  Search,
  GitCompareArrows,
  ShieldQuestion,
  Truck,
} from "lucide-react";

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

const PIPELINE_STEPS = [
  {
    name: "Scout",
    caption: "Reads",
    icon: Search,
    tone: "text-slate-200 border-white/[0.10] bg-white/[0.04]",
  },
  {
    name: "Matcher",
    caption: "Compares",
    icon: GitCompareArrows,
    tone: "text-sky-300 border-sky-400/30 bg-sky-500/10",
  },
  {
    name: "Interrogator",
    caption: "Questions",
    icon: ShieldQuestion,
    tone: "text-violet-300 border-violet-400/30 bg-violet-500/10",
  },
  {
    name: "Courier",
    caption: "Delivers",
    icon: Truck,
    tone: "text-emerald-300 border-emerald-400/30 bg-emerald-500/10",
  },
];

export function HeroSection() {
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
    <section className="rounded-2xl border border-white/[0.08] bg-[#0d1526]/90 p-6 sm:p-8 space-y-6">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.10] bg-white/[0.05] px-3 py-1 text-xs font-medium text-slate-200">
            <Workflow className="h-3.5 w-3.5 text-sky-400" />
            4-Agent Campus Investigation Pipeline
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white">
            Find what was lost. Prove who owns it.
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
            Sleuth coordinates{" "}
            <span className="font-medium text-slate-200">Scout</span>,{" "}
            <span className="font-medium text-sky-300/90">Matcher</span>,{" "}
            <span className="font-medium text-violet-300/90">Interrogator</span>, and{" "}
            <span className="font-medium text-emerald-300/90">Courier</span> agents to match lost
            and found campus items while keeping secret ownership clues locked on the server.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/report/lost"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-amber-500 px-4 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
            >
              <ShieldAlert className="h-4 w-4" />
              Report Lost
            </Link>

            <Link
              href="/report/found"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-emerald-500/50 bg-emerald-500/10 px-4 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors"
            >
              <FilePlus2 className="h-4 w-4" />
              Report Found
            </Link>

            <button
              type="button"
              onClick={handleRunDemo}
              disabled={running}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/[0.12] bg-transparent px-4 text-sm font-semibold text-slate-200 hover:bg-white/[0.06] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {running ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
                  Running...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-sky-400" />
                  Run Demo
                </>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 min-w-0">
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
              {PIPELINE_STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.name}
                    className="flex flex-col md:flex-row items-center gap-1.5 flex-1 min-w-0"
                  >
                    <div
                      className={`w-full md:flex-1 min-w-0 rounded-xl border px-2.5 py-2 text-center space-y-1 ${step.tone}`}
                    >
                      <div className="inline-flex items-center justify-center gap-1 text-xs font-semibold whitespace-nowrap">
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span>{step.name}</span>
                      </div>
                      <p className="text-xs text-slate-300">{step.caption}</p>
                    </div>
                    {idx < PIPELINE_STEPS.length - 1 ? (
                      <>
                        <ArrowDown className="h-4 w-4 text-slate-400 md:hidden shrink-0" />
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400 hidden md:block shrink-0" />
                      </>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      {summary ? (
        <div className="rounded-2xl border border-violet-400/30 bg-violet-500/10 p-4 text-sm space-y-2">
          <div className="flex items-center gap-2 font-semibold text-violet-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-violet-300" />
            Demo Complete: {summary.seededItems} items seeded, true matches scored, and{" "}
            {summary.sonyDecoysRejected + summary.bottleDecoysRejected} decoys rejected.
          </div>
          <p className="text-xs text-slate-300">
            Rahul’s charger verified end-to-end with pickup code{" "}
            <strong className="text-white">{summary.pickupCode}</strong> at{" "}
            <strong className="text-white">{summary.handoverSpot}</strong>.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href={`/case/${summary.verifiedCaseId}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/40 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/25"
            >
              Inspect Verified Case <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/case/lost-sony-headphones"
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
            >
              See Decoy Rejection + Quiz <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/outbox"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/[0.12]"
            >
              Open Outbox <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : null}
    </section>
  );
}
