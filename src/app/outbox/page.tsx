import { Suspense } from "react";
import Link from "next/link";
import { Mail, MessageSquare } from "lucide-react";
import { db } from "@/lib/db";

async function OutboxContent({ channel }: { channel?: string }) {
  const where =
    channel === "email" || channel === "whatsapp" ? { channel } : {};

  const messages = await db.outboxMessage.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-white">
            Simulated Email &amp; WhatsApp Outbox
          </h1>
          <p className="text-sm text-slate-300">
            Demo-safe delivery log showing every Email and WhatsApp dispatch sent by Courier.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {[
            { label: "All", href: "/outbox", active: !channel },
            { label: "Email", href: "/outbox?channel=email", active: channel === "email" },
            {
              label: "WhatsApp",
              href: "/outbox?channel=whatsapp",
              active: channel === "whatsapp",
            },
          ].map((tab) => (
            <Link
              key={tab.label}
              href={tab.href}
              className={`rounded-xl px-4 py-2 text-xs font-semibold border transition-colors ${
                tab.active
                  ? "border-white/20 bg-white/10 text-white"
                  : "border-white/[0.08] bg-[#0d1526]/80 text-slate-300 hover:text-white"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1526]/70 p-10 text-center space-y-2">
          <Mail className="mx-auto h-8 w-8 text-slate-400" />
          <p className="text-sm font-medium text-slate-200">Outbox is empty</p>
          <p className="text-xs text-slate-400">
            Once a match is verified, Courier automatically dispatches Email &amp; WhatsApp handover
            instructions here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="rounded-2xl border border-white/[0.08] bg-[#0d1526]/90 p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {msg.channel === "whatsapp" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 border border-emerald-400/40">
                      <MessageSquare className="h-3 w-3" /> WhatsApp
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs font-semibold text-sky-300 border border-sky-400/40">
                      <Mail className="h-3 w-3" /> Email
                    </span>
                  )}
                  <span className="text-sm font-semibold text-white">
                    To: {msg.recipientName} ({msg.destination})
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400" suppressHydrationWarning>
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <Link
                    href={`/case/${msg.itemId}`}
                    className="text-xs font-semibold text-sky-300 hover:text-sky-200"
                  >
                    Open Case →
                  </Link>
                </div>
              </div>
              <p className="text-xs font-semibold text-slate-200">{msg.subject}</p>
              <p className="text-sm text-slate-300 whitespace-pre-line">{msg.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default async function OutboxPage({
  searchParams,
}: {
  searchParams: Promise<{ channel?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d1526]/60 p-8 text-sm text-slate-300">
          Loading outbox...
        </div>
      }
    >
      <OutboxLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function OutboxLoader({
  searchParams,
}: {
  searchParams: Promise<{ channel?: string }>;
}) {
  const resolved = await searchParams;
  return <OutboxContent channel={resolved.channel} />;
}
