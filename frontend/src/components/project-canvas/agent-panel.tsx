"use client";

import { useParams } from "next/navigation";
import { Loader2, Play, Sparkles } from "lucide-react";

import { PanelCard } from "@/components/workspace/PanelCard";
import { useAgents } from "@/hooks/useAgents";

const statusStyles: Record<string, string> = {
  Completed: "bg-emerald-500/15 text-emerald-300",
  Running: "bg-cyan-500/15 text-cyan-300",
  Idle: "bg-zinc-500/15 text-zinc-300",
  Queued: "bg-amber-500/15 text-amber-300",
  Failed: "bg-red-500/15 text-red-300",
};

export function AgentPanel() {
  const params = useParams();
  const projectId =
    typeof params.projectId === "string" ? params.projectId : undefined;

  const {
    agents,
    loading,
    triggering,
    error,
    hasActiveAgents,
    startPipeline,
  } = useAgents(projectId);

  return (
    <aside className="h-full">
      <PanelCard
        title="AI Orchestration"
        subtitle="ConsultOS agent network"
      >
        {projectId && (
          <div className="mb-4 flex items-center justify-between gap-3">
            <span className="text-xs text-zinc-400">
              {hasActiveAgents
                ? "Agents executing in background..."
                : "Ready for execution"}
            </span>

            <button
              type="button"
              onClick={startPipeline}
              disabled={triggering || hasActiveAgents}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3 py-2 text-xs font-medium text-white transition hover:bg-indigo-400 disabled:opacity-50"
            >
              {triggering || hasActiveAgents ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              {hasActiveAgents ? "Running..." : "Run Agent Pipeline"}
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-sm text-zinc-500">
            Loading agent status...
          </div>
        ) : (
          <div className="space-y-3">
            {agents.map((agent) => (
              <div
                key={agent.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white">
                      {agent.name}
                    </p>

                    <p className="mt-0.5 text-xs text-cyan-300">
                      {agent.role}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-zinc-500">
                      {agent.detail}
                    </p>

                    {agent.active_job_stage && (
                      <p className="mt-2 text-[11px] text-zinc-400">
                        Stage: {agent.active_job_stage}
                      </p>
                    )}

                    {agent.deliverables_total > 0 && (
                      <p className="mt-1 text-[11px] text-zinc-500">
                        Deliverables: {agent.deliverables_completed}/
                        {agent.deliverables_total}
                      </p>
                    )}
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
        )}

        <div className="mt-6 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4">
          <div className="flex items-center gap-2 text-cyan-200">
            <Sparkles className="h-4 w-4" />

            <p className="text-sm font-semibold">
              Active orchestration
            </p>
          </div>

          <p className="mt-2 text-sm leading-6 text-zinc-300">
            The agent network coordinates discovery synthesis, epic mapping,
            and deliverable drafting directly against PostgreSQL.
          </p>
        </div>
      </PanelCard>
    </aside>
  );
}
