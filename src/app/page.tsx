import Link from "next/link";
import { Suspense } from "react";
import {
  ShieldAlert,
  PackageCheck,
  Sparkles,
  ShieldCheck,
  Search,
  CheckCircle2,
} from "lucide-react";
import { db } from "@/lib/db";
import { toPublicItem } from "@/lib/serializers";
import { ItemCard } from "@/components/ItemCard";
import { HeroSection } from "@/components/HeroSection";
import { CampusRadar } from "@/components/CampusRadar";

async function DashboardContent() {
  const [lostCount, foundCount, matchCount, verifiedCount, recentItems, allZones] =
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
      db.item.findMany({ select: { zone: true } }),
    ]);

  const zoneCounts: Record<string, number> = {};
  for (const row of allZones) {
    zoneCounts[row.zone] = (zoneCounts[row.zone] ?? 0) + 1;
  }

  const stats = [
    {
      label: "Lost Reports",
      value: lostCount,
      subtext: "open reports",
      icon: ShieldAlert,
      accent: "text-amber-400",
      iconBg: "bg-amber-500/15 text-amber-400",
    },
    {
      label: "Found Reports",
      value: foundCount,
      subtext: "logged on campus",
      icon: PackageCheck,
      accent: "text-emerald-400",
      iconBg: "bg-emerald-500/15 text-emerald-400",
    },
    {
      label: "AI Matches",
      value: matchCount,
      subtext: "awaiting owner proof",
      icon: Sparkles,
      accent: "text-sky-400",
      iconBg: "bg-sky-500/15 text-sky-400",
    },
    {
      label: "Recovered",
      value: verifiedCount,
      subtext: "verified & returned",
      icon: ShieldCheck,
      accent: "text-violet-400",
      iconBg: "bg-violet-500/15 text-violet-400",
    },
  ];

  const publicRecent = recentItems.map(toPublicItem);

  return (
    <div className="space-y-8">
      <HeroSection />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/[0.08] bg-[#0d1526]/90 p-4 space-y-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/20"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-300">{stat.label}</span>
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl ${stat.iconBg}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className={`text-2xl font-bold ${stat.accent}`}>{stat.value}</p>
              <p className="text-xs text-slate-400">{stat.subtext}</p>
            </div>
          );
        })}
      </section>

      <CampusRadar zoneCounts={zoneCounts} />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-slate-300" />
            <h2 className="text-sm font-semibold text-white">
              Recent Campus Case Files
            </h2>
          </div>
          <Link
            href="/items"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            View All Items
          </Link>
        </div>

        {publicRecent.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#0d1526]/70 p-8 text-center text-sm text-slate-300">
            No items in database yet. Click <strong>Run Demo</strong> above to load the campus
            demo dataset.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1526]/60 p-8 text-sm text-slate-300">
          Loading Sleuth detective board...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
