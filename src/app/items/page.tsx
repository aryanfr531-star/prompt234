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
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Campus Lost &amp; Found Board</h1>
          <p className="text-sm text-slate-400">
            Public listing — secret verification clues are strictly locked on the server.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {[
            { label: "All", href: "/items", active: !filterType },
            { label: "Lost", href: "/items?type=lost", active: filterType === "lost" },
            { label: "Found", href: "/items?type=found", active: filterType === "found" },
          ].map((tab) => (
            <Link
              key={tab.label}
              href={tab.href}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                tab.active
                  ? "border-amber-500/60 bg-amber-500/20 text-amber-300"
                  : "border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </div>

      {publicItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
          No matching reports found.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
        <div className="rounded-xl border border-slate-800 bg-[#0d1526]/60 p-8 text-sm text-slate-400">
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
