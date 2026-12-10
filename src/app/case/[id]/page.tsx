import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, MapPin, Clock, Lock, FileText, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { toPublicItem } from "@/lib/serializers";
import { RunMatcherButton } from "@/components/RunMatcherButton";
import { MatchCard } from "@/components/MatchCard";
import { StatusTracker } from "@/components/StatusTracker";

const AGENT_BADGE: Record<string, string> = {
  SCOUT: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  MATCHER: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  INTERROGATOR: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  COURIER: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  SYSTEM: "bg-slate-800 text-slate-300 border-slate-700",
};

async function CaseFileContent({ id }: { id: string }) {
  const item = await db.item.findUnique({
    where: { id },
    include: {
      reporter: { select: { id: true, name: true } },
      events: { orderBy: { createdAt: "asc" } },
      lostMatches: {
        orderBy: { totalScore: "desc" },
        include: {
          foundItem: { include: { reporter: { select: { id: true, name: true } } } },
          attempts: { orderBy: { attemptNumber: "asc" } },
        },
      },
      foundMatches: {
        orderBy: { totalScore: "desc" },
        include: {
          lostItem: { include: { reporter: { select: { id: true, name: true } } } },
          attempts: { orderBy: { attemptNumber: "asc" } },
        },
      },
    },
  });

  if (!item) {
    notFound();
  }

  // Strip hiddenDetails immediately before rendering
  const publicItem = toPublicItem(item);

  const mapAttempts = (
    attempts: Array<{
      id: string;
      attemptNumber: number;
      questionsJson: string;
      answersJson: string;
      verdict: string;
      confidence: number;
      reasoning: string;
    }>
  ) =>
    attempts.map((a) => ({
      id: a.id,
      attemptNumber: a.attemptNumber,
      questions: JSON.parse(a.questionsJson) as string[],
      answers: JSON.parse(a.answersJson) as string[],
      verdict: a.verdict,
      confidence: a.confidence,
      reasoning: a.reasoning,
    }));

  const matchIds = [
    ...item.lostMatches.map((m) => m.id),
    ...item.foundMatches.map((m) => m.id),
  ];

  // Fetch events logged directly on this item OR on any match involving this item
  const timelineEvents = await db.caseEvent.findMany({
    where: {
      OR: [
        { itemId: item.id },
        ...(matchIds.length > 0 ? [{ matchId: { in: matchIds } }] : []),
      ],
    },
    orderBy: { createdAt: "asc" },
  });

  const matchCards = [
    ...item.lostMatches.map((m) => ({
      matchId: m.id,
      totalScore: m.totalScore,
      attrScore: m.attrScore,
      textScore: m.textScore,
      timeScore: m.timeScore,
      locationScore: m.locationScore,
      explanation: m.explanation,
      status: m.status,
      pickupCode: m.pickupCode,
      handoverZone: m.handoverZone,
      candidate: toPublicItem(m.foundItem),
      attempts: mapAttempts(m.attempts),
    })),
    ...item.foundMatches.map((m) => ({
      matchId: m.id,
      totalScore: m.totalScore,
      attrScore: m.attrScore,
      textScore: m.textScore,
      timeScore: m.timeScore,
      locationScore: m.locationScore,
      explanation: m.explanation,
      status: m.status,
      pickupCode: m.pickupCode,
      handoverZone: m.handoverZone,
      candidate: toPublicItem(m.lostItem),
      attempts: mapAttempts(m.attempts),
    })),
  ].sort((a, b) => b.totalScore - a.totalScore);

  return (
    <div className="space-y-6">
      <Link
        href="/items"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-amber-300"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Items Board
      </Link>

      <StatusTracker status={publicItem.status} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1526]/90">
            <div className="h-64 w-full bg-slate-900 overflow-hidden">
              <img
                src={publicItem.imageUrl}
                alt={publicItem.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase border ${
                    publicItem.type === "lost"
                      ? "bg-amber-500/20 text-amber-300 border-amber-500/50"
                      : "bg-emerald-500/20 text-emerald-300 border-emerald-500/50"
                  }`}
                >
                  {publicItem.type}
                </span>
                <span className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs text-slate-300">
                  Status: {publicItem.status.replace("_", " ")}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-xs text-slate-400">
                  <Lock className="h-3 w-3 text-amber-400" />
                  Secret clues protected on server
                </span>
              </div>

              <h1 className="text-2xl font-bold text-slate-100">{publicItem.title}</h1>
              <p className="text-sm leading-relaxed text-slate-300">{publicItem.description}</p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
                <div className="rounded-lg bg-slate-900/70 p-2.5 border border-slate-800">
                  <span className="text-slate-400 block">Category</span>
                  <span className="font-medium text-slate-200">{publicItem.category}</span>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-2.5 border border-slate-800">
                  <span className="text-slate-400 block">Brand / Color</span>
                  <span className="font-medium text-slate-200">
                    {publicItem.brand} • {publicItem.color}
                  </span>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-2.5 border border-slate-800">
                  <span className="text-slate-400 block">Material / Size</span>
                  <span className="font-medium text-slate-200">
                    {publicItem.material} • {publicItem.size}
                  </span>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-2.5 border border-slate-800">
                  <span className="text-slate-400 block">Condition</span>
                  <span className="font-medium text-slate-200">{publicItem.condition}</span>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-2.5 border border-slate-800">
                  <span className="text-slate-400 block">Reporter</span>
                  <span className="font-medium text-slate-200">
                    {publicItem.reporterName ?? "Campus Student"}
                  </span>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-2.5 border border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-amber-400" /> Zone
                  </span>
                  <span className="font-medium text-slate-200">{publicItem.zone}</span>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-2.5 border border-slate-800 col-span-2 sm:col-span-3">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Clock className="h-3 w-3 text-slate-400" /> Reported Time
                  </span>
                  <span className="font-medium text-slate-200">
                    {new Date(publicItem.occurredAt).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-400" />
                <h2 className="text-lg font-semibold text-slate-100">
                  AI Match Candidates ({matchCards.length})
                </h2>
              </div>
              <RunMatcherButton itemId={publicItem.id} />
            </div>

            {matchCards.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-6 text-sm text-slate-400">
                No matches scored above threshold yet. Click{" "}
                <strong className="text-amber-300">Run Matcher AI</strong> above to compare this
                case against all open {publicItem.type === "lost" ? "found" : "lost"} items.
              </div>
            ) : (
              <div className="space-y-4">
                {matchCards.map((card) => (
                  <MatchCard key={card.matchId} {...card} />
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="rounded-2xl border border-slate-800 bg-[#0d1526]/90 p-5 space-y-4 h-fit">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <FileText className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
              Case File Timeline
            </h2>
          </div>

          {timelineEvents.length === 0 ? (
            <p className="text-xs text-slate-400">No agent events logged yet.</p>
          ) : (
            <ol className="space-y-4">
              {timelineEvents.map((ev) => {
                const isRejected = ev.action === "CANDIDATE_REJECTED";
                const badgeCls = isRejected
                  ? "bg-rose-500/15 text-rose-300 border-rose-500/40"
                  : AGENT_BADGE[ev.agent] ?? AGENT_BADGE.SYSTEM;
                return (
                  <li
                    key={ev.id}
                    className={`relative pl-4 border-l space-y-1 ${
                      isRejected ? "border-rose-500/40" : "border-amber-500/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${badgeCls}`}
                      >
                        {ev.agent} {isRejected ? "• DECOY REJECTED" : ""}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(ev.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{ev.summary}</p>
                  </li>
                );
              })}
            </ol>
          )}
        </aside>
      </div>
    </div>
  );
}

export default async function CasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-800 bg-[#0d1526]/60 p-8 text-sm text-slate-400">
          Opening Case File...
        </div>
      }
    >
      <CasePageLoader params={params} />
    </Suspense>
  );
}

async function CasePageLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CaseFileContent id={id} />;
}
