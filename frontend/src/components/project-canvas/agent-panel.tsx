import { Sparkles } from "lucide-react";

import { PanelCard } from "@/components/project-canvas/panel-card";
import { orchestrationAgents } from "@/data/mock/project-canvas";

const statusStyles: Record<string, string> = {
  Online: "bg-emerald-500/15 text-emerald-300",
  Working: "bg-cyan-500/15 text-cyan-300",
  Idle: "bg-zinc-500/15 text-zinc-300",
  Queued: "bg-amber-500/15 text-amber-300",
};

export function AgentPanel() {
  return (
    <aside className="rounded-[2rem] border border-white/10 bg-zinc-950/70 p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.02)] lg:sticky lg:top-24">
      <PanelCard title="AI Orchestration" subtitle="Live agent workflow" className="border-0 bg-transparent p-0 shadow-none">
        <div className="space-y-3">
          {orchestrationAgents.map((agent) => (
            <div key={agent.name} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-white">{agent.name}</p>
                <span className={`rounded-full px-2.5 py-1 text-xs ${statusStyles[agent.status]}`}>
                  {agent.status}
                </span>
              </div>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{agent.detail}</p>
            </div>
          ))}
        </div>
      </PanelCard>

      <div className="mt-6 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4">
        <div className="flex items-center gap-2 text-cyan-200">
          <Sparkles className="h-4 w-4" />
          <p className="text-sm font-semibold">Active orchestration</p>
        </div>
        <p className="mt-2 text-sm text-zinc-300">
          The agent network is coordinating discovery, requirements, and delivery artifacts in real time.
        </p>
      </div>
    </aside>
  );
}
