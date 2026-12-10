import { FileText, Search, Sparkles, ShieldAlert, Truck, Ban } from "lucide-react";

export interface TimelineEventItem {
  id: string;
  agent: string;
  action: string;
  summary: string;
  createdAt: Date;
}

const AGENT_STYLE: Record<string, { badge: string; dot: string }> = {
  SCOUT: {
    badge: "bg-[#f1f5f9] text-[var(--ink)] border-[var(--border)]",
    dot: "bg-[var(--ink-strong)]",
  },
  MATCHER: {
    badge: "bg-[var(--match-tint)] text-[var(--match-text)] border-transparent",
    dot: "bg-[var(--match-text)]",
  },
  INTERROGATOR: {
    badge: "bg-[var(--recovered-tint)] text-[var(--recovered-text)] border-transparent",
    dot: "bg-[var(--recovered-text)]",
  },
  COURIER: {
    badge: "bg-[var(--found-tint)] text-[var(--found-text)] border-transparent",
    dot: "bg-[var(--found-text)]",
  },
  SYSTEM: {
    badge: "bg-[#f1f5f9] text-[var(--muted)] border-[var(--border)]",
    dot: "bg-[var(--muted)]",
  },
};

function AgentIcon({ agent, isRejected }: { agent: string; isRejected: boolean }) {
  if (isRejected) return <Ban className="h-3 w-3" />;
  switch (agent) {
    case "SCOUT":
      return <Search className="h-3 w-3" />;
    case "MATCHER":
      return <Sparkles className="h-3 w-3" />;
    case "INTERROGATOR":
      return <ShieldAlert className="h-3 w-3" />;
    case "COURIER":
      return <Truck className="h-3 w-3" />;
    default:
      return <FileText className="h-3 w-3" />;
  }
}

export function CaseTimeline({ events }: { events: TimelineEventItem[] }) {
  return (
    <aside className="sleuth-card p-6 space-y-4 h-fit">
      <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[var(--muted)]" />
          <h2 className="text-sm font-semibold text-[var(--ink)]">Case File Timeline</h2>
        </div>
        <span className="rounded-full border border-[var(--border)] bg-[#f8fafc] px-2.5 py-0.5 text-xs font-medium text-[var(--muted)]">
          {events.length} events
        </span>
      </div>

      {events.length === 0 ? (
        <p className="text-xs text-[var(--muted)]">No agent events logged yet.</p>
      ) : (
        <ol className="space-y-4">
          {events.map((ev) => {
            const isRejected = ev.action === "CANDIDATE_REJECTED";
            const style = isRejected
              ? {
                  badge: "bg-rose-50 text-rose-700 border-rose-200",
                  dot: "bg-rose-600",
                }
              : AGENT_STYLE[ev.agent] ?? AGENT_STYLE.SYSTEM;

            return (
              <li
                key={ev.id}
                className={`relative pl-4 border-l space-y-1.5 ${
                  isRejected ? "border-rose-200" : "border-[var(--border)]"
                }`}
              >
                <span
                  className={`absolute -left-[5px] top-1.5 h-2 w-2 rounded-full ${style.dot}`}
                />
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-xs font-semibold ${style.badge}`}
                  >
                    <AgentIcon agent={ev.agent} isRejected={isRejected} />
                    {ev.agent} {isRejected ? "· DECOY REJECTED" : ""}
                  </span>
                  <span className="text-xs text-[var(--muted)]" suppressHydrationWarning>
                    {new Date(ev.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                  {ev.action.replace(/_/g, " ")}
                </p>
                <p className="text-xs text-[var(--ink)] leading-relaxed">{ev.summary}</p>
              </li>
            );
          })}
        </ol>
      )}
    </aside>
  );
}
