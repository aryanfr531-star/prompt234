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
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--muted)]">{label}</span>
        <span className="font-semibold text-[var(--ink)]">
          {value}/{max}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#eef2f6]">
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
    <div className="sleuth-card p-6 space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="w-28 shrink-0 overflow-hidden rounded-xl border border-[var(--border)]">
            <ItemImage
              src={candidate.imageUrl}
              category={candidate.category}
              title={candidate.title}
              type={candidate.type}
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                  candidate.type === "found"
                    ? "bg-[var(--found-tint)] text-[var(--found-text)]"
                    : "bg-[var(--lost-tint)] text-[var(--lost-text)]"
                }`}
              >
                {candidate.type}
              </span>
              <span className="text-xs text-[var(--muted)]">
                {candidate.brand} · {candidate.color} · {candidate.reporterName ?? "Campus Student"}
              </span>
            </div>
            <Link
              href={`/case/${candidate.id}`}
              className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--ink)] hover:text-[var(--match-text)] transition-colors duration-150 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
            >
              {candidate.title}
              <ExternalLink className="h-3.5 w-3.5 text-[var(--muted)]" />
            </Link>
            <div className="flex flex-wrap items-center gap-4 text-[13px] text-[var(--muted)]">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                {candidate.zone}
              </span>
              <span className="flex items-center gap-1.5" suppressHydrationWarning>
                <Clock className="h-3.5 w-3.5" />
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
          <div className="rounded-xl bg-[var(--match-tint)] px-3.5 py-2 text-center">
            <span className="block text-2xl font-bold text-[var(--match-text)]">
              {totalScore}%
            </span>
            <span className="block text-xs font-medium text-[var(--match-text)]">
              Match Score
            </span>
          </div>
          <span className="text-xs capitalize text-[var(--muted)]">
            {status.replace("_", " ")}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 pt-2">
        <ScoreBar label="Visual & Attrs" value={attrScore} max={50} colorClass="bg-[#0369a1]" />
        <ScoreBar label="Text Overlap" value={textScore} max={20} colorClass="bg-[#0284c7]" />
        <ScoreBar label="Time Plausible" value={timeScore} max={15} colorClass="bg-[#047857]" />
        <ScoreBar label="Zone Proximity" value={locationScore} max={15} colorClass="bg-[#6d28d9]" />
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[#f8fafc] px-4 py-3 text-xs text-[var(--ink)] leading-relaxed">
        <strong className="text-[var(--match-text)]">Why this match: </strong>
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
