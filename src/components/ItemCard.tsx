import Link from "next/link";
import { MapPin, Clock } from "lucide-react";
import type { PublicItem } from "@/lib/serializers";
import { ItemImage } from "./ItemImage";

const STATUS_STYLE: Record<string, string> = {
  reported: "bg-[var(--card)] text-[var(--muted)] border-[var(--border)]",
  matched: "bg-[var(--card)] text-[var(--muted)] border-[var(--border)]",
  verified: "bg-[var(--recovered-tint)] text-[var(--recovered-text)] border-transparent",
  handed_over: "bg-[var(--recovered-tint)] text-[var(--recovered-text)] border-transparent",
  closed: "bg-[var(--recovered-tint)] text-[var(--recovered-text)] border-transparent",
  manual_review: "bg-rose-50 text-rose-700 border-rose-200",
};

function formatRelativeTime(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function formatStatusLabel(status: string): string {
  const label = status.replace(/_/g, " ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function ItemCard({ item }: { item: PublicItem }) {
  const isLost = item.type === "lost";
  const statusClass =
    STATUS_STYLE[item.status] ??
    "bg-[var(--card)] text-[var(--muted)] border-[var(--border)]";

  const chips = [item.color, item.brand]
    .map((v) => v?.trim())
    .filter((v): v is string => Boolean(v && v.toLowerCase() !== "unknown"))
    .slice(0, 2);

  return (
    <Link
      href={`/case/${item.id}`}
      className="sleuth-card sleuth-card-hover group flex h-full flex-col overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
    >
      <div className="relative w-full overflow-hidden border-b border-[var(--border)]">
        <ItemImage
          src={item.imageUrl}
          category={item.category}
          title={item.title}
          type={item.type}
        />
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
            isLost
              ? "bg-[var(--lost-tint)] text-[var(--lost-text)]"
              : "bg-[var(--found-tint)] text-[var(--found-text)]"
          }`}
        >
          {item.type}
        </span>
        <span
          className={`absolute right-3 top-3 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusClass}`}
        >
          {formatStatusLabel(item.status)}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-2">
          <h3 className="text-[15px] leading-snug font-semibold text-[var(--ink)] line-clamp-2">
            {item.title}
          </h3>

          <div className="flex flex-wrap items-center gap-3 text-[13px] text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {item.zone}
            </span>
            <span className="inline-flex items-center gap-1.5" suppressHydrationWarning>
              <Clock className="h-3.5 w-3.5 shrink-0" />
              {formatRelativeTime(item.occurredAt)}
            </span>
          </div>
        </div>

        {chips.length > 0 ? (
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
            {chips.map((chip) => (
              <span
                key={chip}
                className="rounded-[8px] bg-[#f1f5f9] px-2.5 py-1 text-[12px] font-medium text-[var(--ink)]"
              >
                {chip}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </Link>
  );
}
