import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, MapPin, Clock, Lock, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { toPublicItem } from "@/lib/serializers";
import { RunMatcherButton } from "@/components/RunMatcherButton";
import { MatchCard } from "@/components/MatchCard";
import { StatusTracker } from "@/components/StatusTracker";
import { CaseTimeline } from "@/components/CaseTimeline";
import { ItemImage } from "@/components/ItemImage";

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
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)] transition-colors duration-150 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Items Board
      </Link>

      <StatusTracker status={publicItem.status} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="sleuth-card overflow-hidden">
            <div className="max-h-72 overflow-hidden border-b border-[var(--border)]">
              <ItemImage
                src={publicItem.imageUrl}
                category={publicItem.category}
                title={publicItem.title}
                type={publicItem.type}
              />
            </div>
            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                    publicItem.type === "lost"
                      ? "bg-[var(--lost-tint)] text-[var(--lost-text)]"
                      : "bg-[var(--found-tint)] text-[var(--found-text)]"
                  }`}
                >
                  {publicItem.type}
                </span>
                <span className="rounded-full border border-[var(--border)] bg-[var(--card)] px-2.5 py-0.5 text-xs text-[var(--muted)] capitalize">
                  {publicItem.status.replace("_", " ")}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[#f8fafc] px-2.5 py-0.5 text-xs text-[var(--muted)]">
                  <Lock className="h-3 w-3" />
                  Secret clues locked on server
                </span>
              </div>

              <h1 className="text-2xl font-bold text-[var(--ink)]">{publicItem.title}</h1>
              <p className="text-sm leading-relaxed text-[var(--muted)]">
                {publicItem.description}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
                <div className="rounded-xl bg-[#f8fafc] p-3 border border-[var(--border)]">
                  <span className="text-[var(--muted)] block">Category</span>
                  <span className="font-semibold text-[var(--ink)]">{publicItem.category}</span>
                </div>
                <div className="rounded-xl bg-[#f8fafc] p-3 border border-[var(--border)]">
                  <span className="text-[var(--muted)] block">Brand · Color</span>
                  <span className="font-semibold text-[var(--ink)]">
                    {publicItem.brand} · {publicItem.color}
                  </span>
                </div>
                <div className="rounded-xl bg-[#f8fafc] p-3 border border-[var(--border)]">
                  <span className="text-[var(--muted)] block">Material · Size</span>
                  <span className="font-semibold text-[var(--ink)]">
                    {publicItem.material} · {publicItem.size}
                  </span>
                </div>
                <div className="rounded-xl bg-[#f8fafc] p-3 border border-[var(--border)]">
                  <span className="text-[var(--muted)] block">Condition</span>
                  <span className="font-semibold text-[var(--ink)]">{publicItem.condition}</span>
                </div>
                <div className="rounded-xl bg-[#f8fafc] p-3 border border-[var(--border)]">
                  <span className="text-[var(--muted)] block">Reporter</span>
                  <span className="font-semibold text-[var(--ink)]">
                    {publicItem.reporterName ?? "Campus Student"}
                  </span>
                </div>
                <div className="rounded-xl bg-[#f8fafc] p-3 border border-[var(--border)]">
                  <span className="text-[var(--muted)] flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> Zone
                  </span>
                  <span className="font-semibold text-[var(--ink)]">{publicItem.zone}</span>
                </div>
                <div className="rounded-xl bg-[#f8fafc] p-3 border border-[var(--border)] col-span-2 sm:col-span-3">
                  <span className="text-[var(--muted)] flex items-center gap-1">
                    <Clock className="h-3 w-3" /> Reported Time
                  </span>
                  <span className="font-semibold text-[var(--ink)]" suppressHydrationWarning>
                    {new Date(publicItem.occurredAt).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--match-text)]" />
                <h2 className="text-[15px] font-semibold text-[var(--ink)]">
                  AI Match Candidates ({matchCards.length})
                </h2>
              </div>
              <RunMatcherButton itemId={publicItem.id} />
            </div>

            {matchCards.length === 0 ? (
              <div className="sleuth-card p-6 text-sm text-[var(--muted)]">
                No matches scored above threshold yet. Click{" "}
                <strong className="text-[var(--ink)]">Run Matcher AI</strong> above to compare this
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

        <CaseTimeline events={timelineEvents} />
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
        <div className="sleuth-card p-8 text-sm text-[var(--muted)]">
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
