import Link from "next/link";
import { MapPin, Clock, ArrowRight } from "lucide-react";
import type { PublicItem } from "@/lib/serializers";

const STATUS_COLORS: Record<string, string> = {
  reported: "bg-slate-800 text-slate-300 border-slate-700",
  matched: "bg-amber-500/15 text-amber-300 border-amber-500/40",
  verified: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  handed_over: "bg-cyan-500/15 text-cyan-300 border-cyan-500/40",
  closed: "bg-slate-800/80 text-slate-400 border-slate-700",
  manual_review: "bg-rose-500/15 text-rose-300 border-rose-500/40",
};

export function ItemCard({ item }: { item: PublicItem }) {
  const isLost = item.type === "lost";
  const statusClass =
    STATUS_COLORS[item.status] ?? "bg-slate-800 text-slate-300 border-slate-700";

  return (
    <Link
      href={`/case/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#0d1526]/90 transition-all hover:border-amber-500/50 hover:shadow-lg hover:shadow-amber-500/5"
    >
      <div className="relative h-44 w-full overflow-hidden bg-slate-900">
        <img
          src={item.imageUrl}
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider border ${
            isLost
              ? "bg-amber-500/20 text-amber-300 border-amber-500/50"
              : "bg-emerald-500/20 text-emerald-300 border-emerald-500/50"
          }`}
        >
          {item.type}
        </span>
        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-medium border ${statusClass}`}
        >
          {item.status.replace("_", " ")}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>{item.category}</span>
            <span>•</span>
            <span>{item.brand}</span>
            <span>•</span>
            <span>{item.color}</span>
          </div>
          <h3 className="mt-1.5 text-base font-semibold text-slate-100 group-hover:text-amber-300 transition-colors line-clamp-1">
            {item.title}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400 line-clamp-2">
            {item.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-amber-400/80" />
              {item.zone}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-500" />
              {new Date(item.occurredAt).toLocaleDateString("en-IN", {
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
          <span className="flex items-center gap-1 font-medium text-amber-400 opacity-80 group-hover:opacity-100">
            Case File <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
