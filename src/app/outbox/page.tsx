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
          <h1 className="text-2xl font-bold text-[var(--ink)]">
            Simulated Email &amp; WhatsApp Outbox
          </h1>
          <p className="text-sm text-[var(--muted)]">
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
              className={`rounded-xl px-4 py-2 text-xs font-semibold border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20 ${
                tab.active
                  ? "border-[var(--border)] bg-[var(--card)] text-[var(--ink)] shadow-[var(--card-shadow)]"
                  : "border-transparent bg-transparent text-[var(--muted)] hover:bg-[#1f2933]/[0.04] hover:text-[var(--ink)]"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </div>

      {messages.length === 0 ? (
        <div className="sleuth-card p-10 text-center space-y-2">
          <Mail className="mx-auto h-8 w-8 text-[var(--muted)]" />
          <p className="text-sm font-semibold text-[var(--ink)]">Outbox is empty</p>
          <p className="text-xs text-[var(--muted)]">
            Once a match is verified, Courier automatically dispatches Email &amp; WhatsApp handover
            instructions here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className="sleuth-card p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {msg.channel === "whatsapp" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--found-tint)] px-2.5 py-0.5 text-xs font-semibold text-[var(--found-text)]">
                      <MessageSquare className="h-3 w-3" /> WhatsApp
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--match-tint)] px-2.5 py-0.5 text-xs font-semibold text-[var(--match-text)]">
                      <Mail className="h-3 w-3" /> Email
                    </span>
                  )}
                  <span className="text-sm font-semibold text-[var(--ink)]">
                    To: {msg.recipientName} ({msg.destination})
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[var(--muted)]" suppressHydrationWarning>
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <Link
                    href={`/case/${msg.itemId}`}
                    className="text-xs font-semibold text-[var(--match-text)] hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e293b]/20"
                  >
                    Open Case →
                  </Link>
                </div>
              </div>
              <p className="text-xs font-semibold text-[var(--ink)]">{msg.subject}</p>
              <p className="text-sm text-[var(--muted)] whitespace-pre-line">{msg.body}</p>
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
        <div className="sleuth-card p-8 text-sm text-[var(--muted)]">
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
