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
          <h1 className="text-2xl font-bold text-[var(--ink)]">
            Campus Lost &amp; Found Board
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Public listing — secret verification clues are locked on the server.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {[
            {
              label: "All",
              href: "/items",
              active: !filterType,
              tone: "border-[var(--border)] bg-[var(--card)] text-[var(--ink)] shadow-[var(--card-shadow)]",
            },
            {
              label: "Lost",
              href: "/items?type=lost",
              active: filterType === "lost",
              tone: "border-transparent bg-[var(--lost-tint)] text-[var(--lost-text)]",
            },
            {
              label: "Found",
              href: "/items?type=found",
              active: filterType === "found",
              tone: "border-transparent bg-[var(--found-tint)] text-[var(--found-text)]",
            },
          ].map((tab) => (
            <Link
              key={tab.label}
              href={tab.href}
              className={`rounded-xl px-4 py-2 text-xs font-semibold border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20 ${
                tab.active
                  ? tab.tone
                  : "border-transparent bg-transparent text-[var(--muted)] hover:bg-[#1f2933]/[0.04] hover:text-[var(--ink)]"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </div>

      {publicItems.length === 0 ? (
        <div className="sleuth-card p-10 text-center text-sm text-[var(--muted)]">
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
        <div className="sleuth-card p-8 text-sm text-[var(--muted)]">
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
