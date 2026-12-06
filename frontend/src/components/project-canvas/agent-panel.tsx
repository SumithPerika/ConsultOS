"use client";

import { Sparkles } from "lucide-react";

import { PanelCard } from "@/components/workspace/PanelCard";
import { orchestrationAgents } from "@/data/mock/project-canvas";

const statusStyles: Record<string, string> = {
  Online: "bg-emerald-500/15 text-emerald-300",
  Working: "bg-cyan-500/15 text-cyan-300",
  Idle: "bg-zinc-500/15 text-zinc-300",
  Queued: "bg-amber-500/15 text-amber-300",
};

export function AgentPanel() {
  return (
    <aside className="h-full">
      <PanelCard
        title="AI Orchestration"
        subtitle="ConsultOS agent network"
      >
        <div className="space-y-3">
          {orchestrationAgents.map((agent) => (
            <div
              key={agent.name}
              className="rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white">
                    {agent.name}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-zinc-500">
                    {agent.detail}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${
                    statusStyles[agent.status] ??
                    "bg-zinc-500/15 text-zinc-300"
                  }`}
                >
                  {agent.status}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4">
          <div className="flex items-center gap-2 text-cyan-200">
            <Sparkles className="h-4 w-4" />

            <p className="text-sm font-semibold">
              Active orchestration
            </p>
          </div>

          <p className="mt-2 text-sm leading-6 text-zinc-300">
            The agent network is coordinating discovery, requirements,
            and delivery artifacts in real time.
          </p>
        </div>
      </PanelCard>
    </aside>
  );
}