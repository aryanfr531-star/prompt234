import { Check, AlertTriangle } from "lucide-react";

const STEPS = [
  { key: "reported", label: "Reported" },
  { key: "matched", label: "Matched" },
  { key: "verified", label: "Verified" },
  { key: "handed_over", label: "Handed Over" },
  { key: "closed", label: "Closed" },
];

export function StatusTracker({ status }: { status: string }) {
  if (status === "manual_review") {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
        <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
        Case Status: Flagged for Campus Security Manual Review (2 verification attempts used)
      </div>
    );
  }

  const activeIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === status)
  );

  return (
    <div className="sleuth-card p-4">
      <div className="flex items-center justify-between gap-2 overflow-x-auto">
        {STEPS.map((step, idx) => {
          const done = idx < activeIdx || status === "closed";
          const current = idx === activeIdx && status !== "closed";
          return (
            <div key={step.key} className="flex flex-1 items-center min-w-[80px]">
              <div className="flex flex-col items-center gap-2 w-full">
                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs font-bold ${
                    done
                      ? "border-[var(--recovered-text)] bg-[var(--recovered-text)] text-white"
                      : current
                      ? "border-[var(--match-text)] bg-[var(--match-tint)] text-[var(--match-text)]"
                      : "border-[var(--border)] bg-[#f8fafc] text-[var(--muted)]"
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </div>
                <span
                  className={`text-xs font-medium whitespace-nowrap ${
                    done
                      ? "text-[var(--recovered-text)]"
                      : current
                      ? "text-[var(--match-text)]"
                      : "text-[var(--muted)]"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {idx < STEPS.length - 1 ? (
                <div
                  className={`h-0.5 flex-1 -mt-5 mx-1 ${
                    idx < activeIdx ? "bg-[var(--recovered-text)]" : "bg-[#e2e8f0]"
                  }`}
                />
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
