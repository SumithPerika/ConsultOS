"use client";

import {
  Activity,
  CalendarDays,
  Clock3,
  Users,
} from "lucide-react";

import { useWorkspace } from "@/context/WorkspaceContext";
import { useWorkspaceStore } from "@/store/workspace";

function formatLabel(value: string | null): string {
  if (!value) {
    return "Not set";
  }

  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function ProjectHealth() {
  const { project } = useWorkspace();

  const phase = useWorkspaceStore((state) => state.phase);
  const health = useWorkspaceStore((state) => state.health);
  const progress = useWorkspaceStore((state) => state.progress);

  const timeline = formatLabel(project.timeline);
  const priority = formatLabel(project.priority);
  const teamSize = project.team_size ?? "—";
  const discoveryMode = project.discovery_method
    ? project.discovery_method.toUpperCase()
    : "NOT SET";

  return (
    <section className="rounded-[2rem] border border-white/10 bg-zinc-950/70 p-6">
      <div className="flex items-center gap-2">
        <Activity className="h-5 w-5 text-emerald-400" />

        <h3 className="text-lg font-semibold text-white">
          Project Health
        </h3>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-white/5 bg-zinc-900/60 p-4">
          <div className="flex items-center gap-2 text-zinc-400">
            <CalendarDays className="h-4 w-4" />
            Timeline
          </div>

          <p className="mt-2 text-xl font-semibold text-white">
            {timeline}
          </p>
        </div>

        <div className="rounded-xl border border-white/5 bg-zinc-900/60 p-4">
          <div className="flex items-center gap-2 text-zinc-400">
            <Clock3 className="h-4 w-4" />
            Priority
          </div>

          <p className="mt-2 text-xl font-semibold text-amber-300">
            {priority}
          </p>
        </div>

        <div className="rounded-xl border border-white/5 bg-zinc-900/60 p-4">
          <div className="flex items-center gap-2 text-zinc-400">
            <Users className="h-4 w-4" />
            Team Size
          </div>

          <p className="mt-2 text-xl font-semibold text-white">
            {teamSize}
          </p>
        </div>

        <div className="rounded-xl border border-white/5 bg-zinc-900/60 p-4">
          <div className="flex items-center gap-2 text-zinc-400">
            <Activity className="h-4 w-4" />
            Discovery Mode
          </div>

          <p className="mt-2 text-xl font-semibold text-cyan-300">
            {discoveryMode}
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-300">
            Workspace Progress
          </span>

          <span className="text-sm font-semibold text-cyan-300">
            {progress}%
          </span>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-cyan-400 transition-all duration-300"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-500">
              Current Phase
            </p>

            <p className="text-sm font-medium text-white">
              {phase}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-zinc-500">
              Workspace Health
            </p>

            <p
              className={`text-sm font-semibold ${
                health === "Healthy"
                  ? "text-emerald-400"
                  : health === "Warning"
                  ? "text-amber-400"
                  : "text-red-400"
              }`}
            >
              {health}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
