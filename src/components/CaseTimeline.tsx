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
    badge: "bg-white/[0.08] text-slate-200 border-white/[0.12]",
    dot: "bg-slate-300",
  },
  MATCHER: {
    badge: "bg-sky-500/15 text-sky-300 border-sky-400/35",
    dot: "bg-sky-400",
  },
  INTERROGATOR: {
    badge: "bg-violet-500/15 text-violet-300 border-violet-400/35",
    dot: "bg-violet-400",
  },
  COURIER: {
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
    dot: "bg-emerald-400",
  },
  SYSTEM: {
    badge: "bg-white/[0.06] text-slate-300 border-white/[0.10]",
    dot: "bg-slate-400",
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
    <aside className="rounded-2xl border border-white/[0.08] bg-[#0d1526]/90 p-6 space-y-4 h-fit">
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-slate-300" />
          <h2 className="text-sm font-semibold text-white">Case File Timeline</h2>
        </div>
        <span className="rounded-full border border-white/[0.10] bg-white/[0.04] px-2.5 py-0.5 text-xs text-slate-300">
          {events.length} events
        </span>
      </div>

      {events.length === 0 ? (
        <p className="text-xs text-slate-300">No agent events logged yet.</p>
      ) : (
        <ol className="space-y-4">
          {events.map((ev) => {
            const isRejected = ev.action === "CANDIDATE_REJECTED";
            const style = isRejected
              ? {
                  badge: "bg-rose-500/15 text-rose-300 border-rose-400/40",
                  dot: "bg-rose-400",
                }
              : AGENT_STYLE[ev.agent] ?? AGENT_STYLE.SYSTEM;

            return (
              <li
                key={ev.id}
                className={`relative pl-4 border-l space-y-2 ${
                  isRejected ? "border-rose-500/40" : "border-white/[0.10]"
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
                  <span className="text-xs text-slate-400" suppressHydrationWarning>
                    {new Date(ev.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  {ev.action.replace(/_/g, " ")}
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">{ev.summary}</p>
              </li>
            );
          })}
        </ol>
      )}
    </aside>
  );
}
