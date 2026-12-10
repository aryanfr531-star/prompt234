import Link from "next/link";
import { MapPin, Clock, ShieldCheck, ExternalLink } from "lucide-react";
import type { PublicItem } from "@/lib/serializers";

export interface MatchCardProps {
  matchId: string;
  totalScore: number;
  attrScore: number;
  textScore: number;
  timeScore: number;
  locationScore: number;
  explanation: string;
  status: string;
  candidate: PublicItem;
}

function ScoreBar({
  label,
  value,
  max,
  colorClass,
}: {
  label: string;
  value: number;
  max: number;
  colorClass: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono font-semibold text-slate-200">
          {value}/{max}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div className={`h-full rounded-full ${colorClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function MatchCard({
  totalScore,
  attrScore,
  textScore,
  timeScore,
  locationScore,
  explanation,
  status,
  candidate,
}: MatchCardProps) {
  return (
    <div className="rounded-2xl border border-amber-500/30 bg-[#0d1526]/95 p-5 space-y-4 shadow-md">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <img
            src={candidate.imageUrl}
            alt={candidate.title}
            className="h-16 w-20 rounded-lg object-cover border border-slate-700 shrink-0 bg-slate-900"
          />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase border ${
                  candidate.type === "found"
                    ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                    : "bg-amber-500/15 text-amber-300 border-amber-500/40"
                }`}
              >
                {candidate.type}
              </span>
              <span className="text-xs text-slate-400">
                {candidate.brand} • {candidate.color}
              </span>
            </div>
            <Link
              href={`/case/${candidate.id}`}
              className="inline-flex items-center gap-1 text-base font-semibold text-slate-100 hover:text-amber-300"
            >
              {candidate.title}
              <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
            </Link>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3 text-amber-400" />
                {candidate.zone}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3 text-slate-500" />
                {new Date(candidate.occurredAt).toLocaleString([], {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-center">
            <span className="block font-mono text-xl font-bold text-amber-300">
              {totalScore}%
            </span>
            <span className="block text-[10px] uppercase tracking-wider text-amber-200/80">
              Match Score
            </span>
          </div>
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            {status.replace("_", " ")}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 pt-1">
        <ScoreBar label="Visual & Attrs" value={attrScore} max={50} colorClass="bg-amber-400" />
        <ScoreBar label="Text Overlap" value={textScore} max={20} colorClass="bg-sky-400" />
        <ScoreBar label="Time Plausible" value={timeScore} max={15} colorClass="bg-emerald-400" />
        <ScoreBar label="Zone Proximity" value={locationScore} max={15} colorClass="bg-teal-300" />
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-300 leading-relaxed">
        <strong className="text-amber-300">Why this match: </strong>
        {explanation}
      </div>

      <div className="flex items-center justify-between pt-1">
        <span className="text-[11px] text-slate-400">
          Reported by {candidate.reporterName ?? "Campus Student"}
        </span>
        <button
          type="button"
          disabled
          title="Interrogator ownership verification unlocks in Milestone 4"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-semibold text-slate-400 cursor-not-allowed"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-amber-400/60" />
          Verify Ownership (M4)
        </button>
      </div>
    </div>
  );
}
