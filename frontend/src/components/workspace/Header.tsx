"use client";

import {
  Sparkles,
  Clock3,
  Building2,
  Flag,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/context/WorkspaceContext";

export function ProjectHeader() {
  const { project } = useWorkspace();

  return (
    <section className="rounded-[2rem] border border-white/10 bg-zinc-950/70 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

        <div className="max-w-3xl">

          <div className="flex items-center gap-2 text-sm text-cyan-300">
            <Sparkles className="h-4 w-4" />
            <span>ConsultOS Project Workspace</span>
          </div>

          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">
            {project.project_name}
          </h1>

          <p className="mt-4 text-zinc-300 leading-7">
            {project.description}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">

            <div className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-300">
              <Building2 className="h-4 w-4 text-cyan-400" />
              {project.client_name}
            </div>

            <div className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-300">
              <Sparkles className="h-4 w-4 text-violet-400" />
              {project.industry}
            </div>

            <div className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-300">
              <Clock3 className="h-4 w-4 text-amber-400" />
              Backend Loaded
            </div>

            <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300">
              <Flag className="h-4 w-4" />
              Project #{project.id}
            </div>

          </div>

        </div>

        <div className="flex items-center gap-3">

          <div className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
            Active Workspace
          </div>

          <Button size="sm">
            Share Project
          </Button>

        </div>

      </div>
    </section>
  );
}