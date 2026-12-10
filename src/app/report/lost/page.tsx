import Link from "next/link";
import { Suspense } from "react";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { getActiveDemoUser } from "@/lib/active-user";
import { ReportForm } from "@/components/ReportForm";

async function ReportLostContent() {
  const user = await getActiveDemoUser();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)] transition-colors duration-150 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
      </Link>

      <div className="sleuth-card p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--lost-tint)] text-[var(--lost-text)]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-[var(--ink)]">Report a Lost Item</h1>
            <p className="text-xs text-[var(--muted)]">
              Scout AI extracts item traits from your photo &amp; description to start matching.
            </p>
          </div>
        </div>

        <ReportForm type="lost" activeUserName={user.name} />
      </div>
    </div>
  );
}

export default function ReportLostPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl sleuth-card p-8 text-sm text-[var(--muted)]">
          Loading lost report form...
        </div>
      }
    >
      <ReportLostContent />
    </Suspense>
  );
}
