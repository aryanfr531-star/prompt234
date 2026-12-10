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
      <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-200">
        <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
        Case Status: Flagged for Campus Security Manual Review (2 verification attempts used)
      </div>
    );
  }

  const activeIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === status)
  );

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0d1526]/90 p-4">
      <div className="flex items-center justify-between gap-1 overflow-x-auto">
        {STEPS.map((step, idx) => {
          const done = idx < activeIdx || status === "closed";
          const current = idx === activeIdx && status !== "closed";
          return (
            <div key={step.key} className="flex flex-1 items-center min-w-[80px]">
              <div className="flex flex-col items-center gap-1.5 w-full">
                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-bold ${
                    done
                      ? "border-emerald-400 bg-emerald-500 text-slate-950"
                      : current
                      ? "border-amber-400 bg-amber-500/20 text-amber-300"
                      : "border-slate-700 bg-slate-900 text-slate-500"
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </div>
                <span
                  className={`text-[11px] font-medium whitespace-nowrap ${
                    done
                      ? "text-emerald-300"
                      : current
                      ? "text-amber-300"
                      : "text-slate-500"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {idx < STEPS.length - 1 ? (
                <div
                  className={`h-0.5 flex-1 -mt-5 mx-1 ${
                    idx < activeIdx ? "bg-emerald-500/70" : "bg-slate-800"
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
