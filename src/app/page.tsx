import Link from "next/link";
import { Suspense } from "react";
import {
  ShieldAlert,
  PackageCheck,
  Sparkles,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { db } from "@/lib/db";
import { toPublicItem } from "@/lib/serializers";
import { ItemCard } from "@/components/ItemCard";
import { SleuthCrowdHero } from "@/components/ui/sleuth-crowd-hero";
import { RunDemoButton } from "@/components/RunDemoButton";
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
      iconTone: "bg-[var(--lost-tint)] text-[var(--lost-text)]",
    },
    {
      label: "Found Reports",
      value: foundCount,
      subtext: "logged on campus",
      icon: PackageCheck,
      iconTone: "bg-[var(--found-tint)] text-[var(--found-text)]",
    },
    {
      label: "AI Matches",
      value: matchCount,
      subtext: "awaiting owner proof",
      icon: Sparkles,
      iconTone: "bg-[var(--match-tint)] text-[var(--match-text)]",
    },
    {
      label: "Recovered",
      value: verifiedCount,
      subtext: "verified & returned",
      icon: ShieldCheck,
      iconTone: "bg-[var(--recovered-tint)] text-[var(--recovered-text)]",
    },
  ];

  const publicRecent = recentItems.map(toPublicItem);

  return (
    <div className="space-y-8">
      <div className="relative left-1/2 w-screen -translate-x-1/2 -mt-8">
        <SleuthCrowdHero />
      </div>

      <RunDemoButton />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="sleuth-card sleuth-card-hover flex h-full flex-col justify-between p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[var(--muted)]">
                  {stat.label}
                </span>
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl ${stat.iconTone}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="text-[32px] leading-tight font-semibold text-[var(--ink)]">
                {stat.value}
              </p>
              <p className="text-[13px] text-[var(--muted)]">{stat.subtext}</p>
            </div>
          );
        })}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-[var(--ink)]">
            Recent cases
          </h2>
          <Link
            href="/items"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--muted)] hover:text-[var(--ink)] transition-colors duration-150 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
          >
            View All Items
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {publicRecent.length === 0 ? (
          <div className="sleuth-card p-8 text-center text-sm text-[var(--muted)]">
            No items in database yet. Click <strong className="text-[var(--ink)]">Run Demo</strong>{" "}
            above to load the campus demo dataset.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {publicRecent.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      <CampusRadar zoneCounts={zoneCounts} />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="sleuth-card p-8 text-sm text-[var(--muted)]">
          Loading Sleuth detective board...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
