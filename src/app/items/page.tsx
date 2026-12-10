import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { toPublicItem } from "@/lib/serializers";
import { ItemCard } from "@/components/ItemCard";

async function ItemsList({ filterType }: { filterType?: string }) {
  const where =
    filterType === "lost" || filterType === "found" ? { type: filterType } : {};

  const items = await db.item.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { reporter: { select: { id: true, name: true } } },
  });

  const publicItems = items.map(toPublicItem);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-white">Campus Lost &amp; Found Board</h1>
          <p className="text-sm text-slate-300">
            Public listing — secret verification clues are locked on the server.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {[
            { label: "All", href: "/items", active: !filterType, tone: "border-white/20 bg-white/10 text-white" },
            { label: "Lost", href: "/items?type=lost", active: filterType === "lost", tone: "border-amber-400/50 bg-amber-500/20 text-amber-300" },
            { label: "Found", href: "/items?type=found", active: filterType === "found", tone: "border-emerald-400/50 bg-emerald-500/20 text-emerald-300" },
          ].map((tab) => (
            <Link
              key={tab.label}
              href={tab.href}
              className={`rounded-xl px-4 py-2 text-xs font-semibold border transition-colors ${
                tab.active
                  ? tab.tone
                  : "border-white/[0.08] bg-[#0d1526]/80 text-slate-300 hover:text-white"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </div>

      {publicItems.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1526]/70 p-10 text-center text-sm text-slate-300">
          No matching reports found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {publicItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

export default async function ItemsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1526]/60 p-8 text-sm text-slate-300">
          Loading campus items...
        </div>
      }
    >
      <ItemsPageLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function ItemsPageLoader({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const resolved = await searchParams;
  return <ItemsList filterType={resolved.type} />;
}
