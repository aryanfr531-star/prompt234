import Link from "next/link";
import { MapPin, Clock } from "lucide-react";
import type { PublicItem } from "@/lib/serializers";
import { ItemImage } from "./ItemImage";

const STATUS_STYLE: Record<string, string> = {
  reported: "bg-slate-900/85 text-slate-200 border-white/[0.12]",
  matched: "bg-sky-500/20 text-sky-300 border-sky-400/40",
  verified: "bg-violet-500/20 text-violet-300 border-violet-400/40",
  handed_over: "bg-violet-500/20 text-violet-300 border-violet-400/40",
  closed: "bg-violet-500/20 text-violet-300 border-violet-400/40",
  manual_review: "bg-rose-500/20 text-rose-300 border-rose-400/40",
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

export function ItemCard({ item }: { item: PublicItem }) {
  const isLost = item.type === "lost";
  const statusClass =
    STATUS_STYLE[item.status] ?? "bg-slate-900/85 text-slate-200 border-white/[0.12]";

  const chips = [item.color, item.brand]
    .map((v) => v?.trim())
    .filter((v): v is string => Boolean(v && v.toLowerCase() !== "unknown"))
    .slice(0, 2);

  return (
    <Link
      href={`/case/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1526]/90 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:shadow-lg"
    >
      <div className="relative w-full overflow-hidden">
        <ItemImage src={item.imageUrl} category={item.category} type={item.type} />
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide border backdrop-blur-sm ${
            isLost
              ? "bg-amber-500/20 text-amber-300 border-amber-400/40"
              : "bg-emerald-500/20 text-emerald-300 border-emerald-400/40"
          }`}
        >
          {item.type}
        </span>
        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize border backdrop-blur-sm ${statusClass}`}
        >
          {item.status.replace("_", " ")}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-4">
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-white line-clamp-2 group-hover:text-slate-200">
            {item.title}
          </h3>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              {item.zone}
            </span>
            <span className="inline-flex items-center gap-1.5" suppressHydrationWarning>
              <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              {formatRelativeTime(item.occurredAt)}
            </span>
          </div>
        </div>

        {chips.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {chips.map((chip) => (
              <span
                key={chip}
                className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-slate-300"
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
