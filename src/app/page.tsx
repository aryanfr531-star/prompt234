import Link from "next/link";
import { Suspense } from "react";
import { ShieldAlert, FilePlus2, Sparkles, Search, CheckCircle2, Lock } from "lucide-react";
import { db } from "@/lib/db";
import { toPublicItem } from "@/lib/serializers";
import { ItemCard } from "@/components/ItemCard";

async function DashboardContent() {
  const [lostCount, foundCount, matchCount, verifiedCount, recentItems] =
    await Promise.all([
      db.item.count({ where: { type: "lost" } }),
      db.item.count({ where: { type: "found" } }),
      db.match.count(),
      db.item.count({ where: { status: { in: ["verified", "handed_over", "closed"] } } }),
      db.item.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: { reporter: { select: { id: true, name: true } } },
      }),
    ]);

  const stats = [
    { label: "Lost Reports", value: lostCount, accent: "text-amber-400" },
    { label: "Found Reports", value: foundCount, accent: "text-emerald-400" },
    { label: "AI Matches", value: matchCount, accent: "text-sky-400" },
    { label: "Verified / Recovered", value: verifiedCount, accent: "text-teal-300" },
  ];

  const publicRecent = recentItems.map(toPublicItem);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-[#101c36] via-[#0d1526] to-[#091020] p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
              <Lock className="h-3.5 w-3.5" />
              4-Agent Campus Investigation Pipeline
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
              Find what was lost. Prove who owns it.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Sleuth uses <span className="text-amber-300 font-medium">Scout</span>,{" "}
              <span className="text-amber-300 font-medium">Matcher</span>,{" "}
              <span className="text-amber-300 font-medium">Interrogator</span>, and{" "}
              <span className="text-amber-300 font-medium">Courier</span> agents to match lost &amp;
              found campus items while keeping secret ownership clues hidden from the public.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/report/lost"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
            >
              <ShieldAlert className="h-4 w-4" />
              Report Lost Item
            </Link>
            <Link
              href="/report/found"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors"
            >
              <FilePlus2 className="h-4 w-4" />
              Report Found Item
            </Link>
            <button
              type="button"
              disabled
              title="Wired in Milestone 6 after all 4 agents are ready"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-sm font-semibold text-slate-400 cursor-not-allowed"
            >
              <Sparkles className="h-4 w-4 text-amber-400/60" />
              Run Demo (M6)
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-800 bg-[#0d1526]/80 p-4"
          >
            <p className="text-xs font-medium text-slate-400">{stat.label}</p>
            <p className={`mt-1 text-2xl sm:text-3xl font-bold font-mono ${stat.accent}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-amber-400" />
            <h2 className="text-lg font-semibold text-slate-100">
              Recent Campus Case Files
            </h2>
          </div>
          <Link
            href="/items"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300"
          >
            <Search className="h-3.5 w-3.5" />
            View All 16 Items
          </Link>
        </div>

        {publicRecent.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
            No items in database yet. Run the seed script to load the 16 campus demo cases.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {publicRecent.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-800 bg-[#0d1526]/60 p-8 text-sm text-slate-400">
          Loading Sleuth detective board...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
