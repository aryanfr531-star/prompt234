import Link from "next/link";
import { Suspense } from "react";
import { FilePlus2, ArrowLeft } from "lucide-react";
import { getActiveDemoUser } from "@/lib/active-user";
import { ReportForm } from "@/components/ReportForm";

async function ReportFoundContent() {
  const user = await getActiveDemoUser();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
      </Link>

      <div className="rounded-2xl border border-white/[0.08] bg-[#0d1526]/90 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-400">
            <FilePlus2 className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-white">Report a Found Item</h1>
            <p className="text-xs text-slate-300">
              Scout AI locks unique hidden clues on the server so only the real owner can claim it.
            </p>
          </div>
        </div>

        <ReportForm type="found" activeUserName={user.name} />
      </div>
    </div>
  );
}

export default function ReportFoundPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl rounded-2xl border border-white/[0.08] bg-[#0d1526]/60 p-8 text-sm text-slate-300">
          Loading found report form...
        </div>
      }
    >
      <ReportFoundContent />
    </Suspense>
  );
}
