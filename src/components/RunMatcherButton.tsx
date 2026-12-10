"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2 } from "lucide-react";

export function RunMatcherButton({ itemId }: { itemId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  async function handleRun() {
    setLoading(true);
    setNote(null);
    try {
      const res = await fetch("/api/matches/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId }),
      });
      const data = (await res.json()) as {
        matchesCreated?: unknown[];
        rejectedEvaluations?: unknown[];
        error?: string;
      };
      if (!res.ok) {
        setNote(data.error ?? "Matcher error");
      } else {
        const count = data.matchesCreated?.length ?? 0;
        const rejected = data.rejectedEvaluations?.length ?? 0;
        setNote(
          `Found ${count} match(es)${rejected > 0 ? `, rejected ${rejected} decoy(s)` : ""}.`
        );
        router.refresh();
      }
    } catch {
      setNote("Network error running Matcher.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleRun}
        disabled={loading}
        className="inline-flex h-10 items-center gap-2 rounded-xl bg-sky-500 px-4 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors disabled:opacity-60 cursor-pointer"
      >
        {loading ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Scanning Reports...
          </>
        ) : (
          <>
            <Sparkles className="h-3.5 w-3.5" />
            Run Matcher AI
          </>
        )}
      </button>
      {note ? <span className="text-xs text-sky-300">{note}</span> : null}
    </div>
  );
}
