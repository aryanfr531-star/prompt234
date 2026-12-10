"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  ShieldAlert,
  Loader2,
  Send,
  AlertTriangle,
} from "lucide-react";
import { HandoverCard } from "./HandoverCard";

export interface PublicAttempt {
  id: string;
  attemptNumber: number;
  questions: string[];
  answers: string[];
  verdict: string;
  confidence: number;
  reasoning: string;
}

interface VerificationChatProps {
  matchId: string;
  matchStatus: string;
  pickupCode: string | null;
  handoverZone: string | null;
  attempts: PublicAttempt[];
}

export function VerificationChat({
  matchId,
  matchStatus,
  pickupCode,
  handoverZone,
  attempts,
}: VerificationChatProps) {
  const router = useRouter();
  const pendingAttempt = attempts.find((a) => a.verdict === "pending");
  const completedAttempts = attempts.filter((a) => a.verdict !== "pending");

  const [activeAttemptId, setActiveAttemptId] = useState<string | null>(
    pendingAttempt?.id ?? null
  );
  const [attemptNum, setAttemptNum] = useState<number>(
    pendingAttempt?.attemptNumber ?? completedAttempts.length
  );
  const [questions, setQuestions] = useState<string[]>(
    pendingAttempt?.questions ?? []
  );
  const [answers, setAnswers] = useState<string[]>(["", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/verify/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matchId }),
      });
      const data = (await res.json()) as {
        attemptId?: string;
        attemptNumber?: number;
        questions?: string[];
        error?: string;
      };
      if (!res.ok || !data.attemptId || !data.questions) {
        setError(data.error ?? "Unable to generate questions.");
      } else {
        setActiveAttemptId(data.attemptId);
        setAttemptNum(data.attemptNumber ?? 1);
        setQuestions(data.questions);
        setAnswers(["", "", ""]);
        router.refresh();
      }
    } catch {
      setError("Network error contacting Interrogator.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitAnswers(e: FormEvent) {
    e.preventDefault();
    if (!activeAttemptId) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/verify/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId: activeAttemptId, answers }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to grade answers.");
      } else {
        setActiveAttemptId(null);
        setQuestions([]);
        router.refresh();
      }
    } catch {
      setError("Network error submitting answers.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-2 space-y-4 border-t border-white/[0.08] pt-4">
      {completedAttempts.map((att) => {
        const isPassed = att.verdict === "verified";
        const isNeedsMore = att.verdict === "needs_more";
        return (
          <div
            key={att.id}
            className={`rounded-2xl border p-4 text-xs space-y-2 ${
              isPassed
                ? "border-violet-400/40 bg-violet-500/10"
                : isNeedsMore
                ? "border-sky-400/40 bg-sky-500/10"
                : "border-rose-400/40 bg-rose-500/10"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold uppercase tracking-wide text-white">
                Attempt {att.attemptNumber}/2 · {att.verdict.replace("_", " ")}
              </span>
              <span className="font-semibold text-slate-200">
                Confidence: {att.confidence}%
              </span>
            </div>
            <p className="text-slate-200 leading-relaxed">{att.reasoning}</p>
          </div>
        );
      })}

      {error ? (
        <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-200">
          {error}
        </p>
      ) : null}

      {matchStatus === "verified" ||
      matchStatus === "handed_over" ||
      matchStatus === "closed" ? (
        <HandoverCard
          matchId={matchId}
          status={matchStatus}
          pickupCode={pickupCode}
          handoverZone={handoverZone}
        />
      ) : matchStatus === "manual_review" ? (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-200">
          <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
          Max 2 attempts reached — flagged for Campus Security Desk manual review.
        </div>
      ) : activeAttemptId && questions.length === 3 ? (
        <form
          onSubmit={handleSubmitAnswers}
          className="rounded-2xl border border-violet-400/30 bg-white/[0.02] p-4 space-y-4"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-violet-300">
              <ShieldAlert className="h-3.5 w-3.5" />
              Interrogator Quiz · Attempt {attemptNum} of 2
            </span>
            <span className="text-xs text-slate-400">
              Never reveals secret clues
            </span>
          </div>

          {questions.map((q, idx) => (
            <div key={idx} className="space-y-2">
              <label className="block text-xs font-medium text-slate-200">
                {idx + 1}. {q}
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={answers[idx] ?? ""}
                onChange={(e) => {
                  const next = [...answers];
                  next[idx] = e.target.value;
                  setAnswers(next);
                }}
                placeholder="Type your specific answer..."
                className="w-full rounded-xl border border-white/[0.10] bg-slate-950/70 px-3.5 py-2 text-xs text-white placeholder-slate-400 focus:border-violet-400 focus:outline-none"
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-violet-500 px-4 text-xs font-semibold text-white hover:bg-violet-400 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Grading Answers...
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                Submit Verification Answers
              </>
            )}
          </button>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-300">
            {completedAttempts.length === 1
              ? "Attempt 1 failed — 1 final verification attempt remaining."
              : "Interrogator asks 3 questions based on hidden clues."}
          </span>
          <button
            type="button"
            onClick={handleStart}
            disabled={loading}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-violet-500 px-4 text-xs font-semibold text-white hover:bg-violet-400 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Preparing Quiz...
              </>
            ) : (
              <>
                <ShieldCheck className="h-3.5 w-3.5" />
                {completedAttempts.length === 1
                  ? "Try Attempt 2 of 2"
                  : "Verify Ownership"}
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
