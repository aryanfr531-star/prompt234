import { MapPin } from "lucide-react";
import { CAMPUS_ZONES } from "@/lib/campus";

export function CampusRadar({
  zoneCounts,
}: {
  zoneCounts: Record<string, number>;
}) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-[#0d1526]/80 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-amber-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
            Campus Zones &amp; Proximity Grid
          </h2>
        </div>
        <span className="text-xs text-slate-400">
          Used by Matcher (distance scoring) &amp; Courier (midpoint handover)
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {CAMPUS_ZONES.map((zone) => {
          const count = zoneCounts[zone.name] ?? 0;
          return (
            <div
              key={zone.name}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 flex items-center justify-between gap-2"
            >
              <div>
                <p className="text-xs font-semibold text-slate-200">{zone.name}</p>
                <p className="text-[10px] font-mono text-slate-500">
                  ({zone.x}, {zone.y})
                </p>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-xs font-bold ${
                  count > 0
                    ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                    : "bg-slate-800 text-slate-500"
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
