import Link from "next/link";
import { FilePlus2, ArrowLeft } from "lucide-react";

export default function ReportFoundPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-amber-300"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
      </Link>

      <div className="rounded-2xl border border-slate-800 bg-[#0d1526]/90 p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400">
            <FilePlus2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-100">Report a Found Item</h1>
            <p className="text-xs text-slate-400">
              Scout AI intake form — photo upload + secret clue extraction coming in Milestone 2.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-6 text-sm text-slate-400">
          Page shell ready. In Milestone 2, submitting a found item here will run{" "}
          <span className="text-emerald-300 font-medium">Scout</span> and safely store secret clues
          for later ownership verification.
        </div>
      </div>
    </div>
  );
}
