"use client";

import { Suspense } from "react";

import { ProjectSidebar } from "@/components/workspace/Sidebar";
import { Workspace } from "@/components/workspace/Workspace";
import { AgentPanel } from "@/components/project-canvas/agent-panel";

function WorkspaceLoading() {
  return (
    <div className="flex min-h-[400px] items-center justify-center p-8">
      <p className="text-sm text-zinc-400">
        Loading workspace...
      </p>
    </div>
  );
}

export default function ProjectCanvasPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto flex min-h-screen max-w-[1800px] gap-6 p-6">
        <ProjectSidebar />

        <section className="min-w-0 flex-1">
          <Suspense fallback={<WorkspaceLoading />}>
            <Workspace />
          </Suspense>
        </section>

        <div className="hidden w-96 shrink-0 xl:block">
          <AgentPanel />
        </div>
      </div>
    </main>
  );
}