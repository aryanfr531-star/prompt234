import { MapPin } from "lucide-react";
import { CAMPUS_ZONES } from "@/lib/campus";

export function CampusRadar({
  zoneCounts,
}: {
  zoneCounts: Record<string, number>;
}) {
  return (
    <section className="rounded-2xl border border-white/[0.08] bg-[#0d1526]/90 p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-slate-300" />
          <h2 className="text-sm font-semibold text-white">
            Campus Zones &amp; Proximity Grid
          </h2>
        </div>
        <span className="text-xs text-slate-400">
          Used by Matcher for distance scoring &amp; Courier for midpoint handovers
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {CAMPUS_ZONES.map((zone) => {
          const count = zoneCounts[zone.name] ?? 0;
          return (
            <div
              key={zone.name}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 flex items-center justify-between gap-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/20"
            >
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-100">{zone.name}</p>
                <p className="text-xs text-slate-400">
                  Grid ({zone.x}, {zone.y})
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  count > 0
                    ? "bg-sky-500/15 text-sky-300 border border-sky-400/30"
                    : "bg-white/[0.05] text-slate-400"
                }`}
              >
                {count}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
