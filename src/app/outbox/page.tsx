import { Suspense } from "react";
import Link from "next/link";
import { Mail, MessageSquare } from "lucide-react";
import { db } from "@/lib/db";

async function OutboxContent() {
  const messages = await db.outboxMessage.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Simulated Email &amp; WhatsApp Outbox</h1>
        <p className="text-sm text-slate-400">
          Demo-safe delivery log — shows every Email and WhatsApp message sent by Courier without
          needing external messaging APIs.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center space-y-2">
          <Mail className="mx-auto h-8 w-8 text-slate-500" />
          <p className="text-sm font-medium text-slate-300">Outbox is empty</p>
          <p className="text-xs text-slate-400">
            Once Courier triggers on a verified match (Milestone 5), simulated Email and WhatsApp
            handover dispatches will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="rounded-xl border border-slate-800 bg-[#0d1526]/90 p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {msg.channel === "whatsapp" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 border border-emerald-500/40">
                      <MessageSquare className="h-3 w-3" /> WhatsApp
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs font-semibold text-sky-300 border border-sky-500/40">
                      <Mail className="h-3 w-3" /> Email
                    </span>
                  )}
                  <span className="text-sm font-semibold text-slate-100">
                    To: {msg.recipientName} ({msg.destination})
                  </span>
                </div>
                <Link
                  href={`/case/${msg.itemId}`}
                  className="text-xs font-medium text-amber-400 hover:text-amber-300"
                >
                  Open Case →
                </Link>
              </div>
              <p className="text-xs font-semibold text-amber-300">{msg.subject}</p>
              <p className="text-sm text-slate-300 whitespace-pre-line">{msg.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function OutboxPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-800 bg-[#0d1526]/60 p-8 text-sm text-slate-400">
          Loading outbox...
        </div>
      }
    >
      <OutboxContent />
    </Suspense>
  );
}
