import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function ReportLostPage() {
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
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-400">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-100">Report a Lost Item</h1>
            <p className="text-xs text-slate-400">
              Scout AI intake form — photo upload + secret clue extraction coming in Milestone 2.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-6 text-sm text-slate-400">
          Page shell ready. In Milestone 2, uploading an item here will run the{" "}
          <span className="text-amber-300 font-medium">Scout</span> agent on the server to extract
          attributes and hidden ownership clues.
        </div>
      </div>
    </div>
  );
}
