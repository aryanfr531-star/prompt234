import Link from "next/link";
import { MapPin, Clock, ExternalLink } from "lucide-react";
import type { PublicItem } from "@/lib/serializers";
import { ItemImage } from "./ItemImage";
import { VerificationChat, type PublicAttempt } from "./VerificationChat";

export interface MatchCardProps {
  matchId: string;
  totalScore: number;
  attrScore: number;
  textScore: number;
  timeScore: number;
  locationScore: number;
  explanation: string;
  status: string;
  pickupCode: string | null;
  handoverZone: string | null;
  candidate: PublicItem;
  attempts: PublicAttempt[];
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
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-300">{label}</span>
        <span className="font-semibold text-white">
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
  matchId,
  totalScore,
  attrScore,
  textScore,
  timeScore,
  locationScore,
  explanation,
  status,
  pickupCode,
  handoverZone,
  candidate,
  attempts,
}: MatchCardProps) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0d1526]/95 p-6 space-y-4 transition-all duration-200 hover:border-white/20">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="w-24 shrink-0 overflow-hidden rounded-xl border border-white/[0.08]">
            <ItemImage
              src={candidate.imageUrl}
              category={candidate.category}
              type={candidate.type}
            />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase border ${
                  candidate.type === "found"
                    ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/40"
                    : "bg-amber-500/15 text-amber-300 border-amber-400/40"
                }`}
              >
                {candidate.type}
              </span>
              <span className="text-xs text-slate-300">
                {candidate.brand} · {candidate.color} · {candidate.reporterName ?? "Campus Student"}
              </span>
            </div>
            <Link
              href={`/case/${candidate.id}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-sky-300"
            >
              {candidate.title}
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </Link>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {candidate.zone}
              </span>
              <span className="flex items-center gap-1.5" suppressHydrationWarning>
                <Clock className="h-3.5 w-3.5 text-slate-400" />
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

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
          <div className="rounded-xl border border-sky-400/35 bg-sky-500/15 px-3.5 py-2 text-center">
            <span className="block text-2xl font-bold text-sky-300">
              {totalScore}%
            </span>
            <span className="block text-xs text-sky-200">Match Score</span>
          </div>
          <span className="text-xs capitalize text-slate-300">
            {status.replace("_", " ")}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 pt-2">
        <ScoreBar label="Visual & Attrs" value={attrScore} max={50} colorClass="bg-sky-400" />
        <ScoreBar label="Text Overlap" value={textScore} max={20} colorClass="bg-sky-300" />
        <ScoreBar label="Time Plausible" value={timeScore} max={15} colorClass="bg-emerald-400" />
        <ScoreBar label="Zone Proximity" value={locationScore} max={15} colorClass="bg-violet-400" />
      </div>

      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-xs text-slate-300 leading-relaxed">
        <strong className="text-sky-300">Why this match: </strong>
        {explanation}
      </div>

      <VerificationChat
        matchId={matchId}
        matchStatus={status}
        pickupCode={pickupCode}
        handoverZone={handoverZone}
        attempts={attempts}
      />
    </div>
  );
}
