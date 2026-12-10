import { MapPin } from "lucide-react";
import { CAMPUS_ZONES } from "@/lib/campus";

export function CampusRadar({
  zoneCounts,
}: {
  zoneCounts: Record<string, number>;
}) {
  return (
    <section className="border-t border-[var(--border)] pt-6 space-y-3">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-[var(--muted)]" />
          <h2 className="text-[15px] font-semibold text-[var(--ink)]">
            Campus zones
          </h2>
        </div>
        <p className="text-[13px] text-[var(--muted)]">
          Matcher scores distance between these zones; Courier picks handover points.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {CAMPUS_ZONES.map((zone) => {
          const count = zoneCounts[zone.name] ?? 0;
          return (
            <span
              key={zone.name}
              title={`Grid (${zone.x}, ${zone.y})`}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-[13px] font-medium text-[var(--ink)] shadow-[var(--card-shadow)]"
            >
              <span>{zone.name}</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--match-tint)] px-1.5 text-xs font-semibold text-[var(--match-text)]">
                {count}
              </span>
            </span>
          );
        })}
      </div>
    </section>
  );
}
