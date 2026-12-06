"use client";

import { useEffect, useRef } from "react";

import { ActivityTimeline } from "@/components/workspace/ActivityTimeline";
import { Deliverables } from "@/components/workspace/Deliverables";
import { NextAction } from "@/components/workspace/NextAction";
import { OpenQuestions } from "@/components/workspace/OpenQuestions";
import { ProjectHeader } from "@/components/workspace/Header";
import { ProjectHealth } from "@/components/workspace/ProjectHealth";
import { RequirementsSummary } from "@/components/workspace/RequirementsSummary";

import { WorkspaceProvider } from "@/context/WorkspaceContext";
import { useProject } from "@/hooks/useProject";
import { useWorkspaceStore } from "@/store/workspace";

export function Workspace() {
  const { project, loading, error } = useProject();

  const storeProjectId = useWorkspaceStore(
    (state) => state.projectId
  );

  const initializeWorkspace = useWorkspaceStore(
    (state) => state.initializeWorkspace
  );

  const initializedProjectId = useRef<number | null>(null);

  useEffect(() => {
    if (!project) {
      return;
    }

    if (
      initializedProjectId.current === project.id &&
      storeProjectId === project.id
    ) {
      return;
    }

    if (storeProjectId !== project.id) {
      initializeWorkspace(project.outputs, project.id);
    }

    initializedProjectId.current = project.id;
  }, [project, storeProjectId, initializeWorkspace]);

  if (loading) {
    return (
      <div className="p-8 text-zinc-400">
        Loading workspace...
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="p-8 text-red-400">
        {error ?? "Failed to load project."}
      </div>
    );
  }

  return (
    <WorkspaceProvider project={project}>
      <div className="space-y-6">
        <ProjectHeader />

        <div className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
          <div className="space-y-6">
            <ProjectHealth />
            <NextAction />
          </div>

          <Deliverables />
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <RequirementsSummary />
          <OpenQuestions />
        </div>

        <ActivityTimeline />
      </div>
    </WorkspaceProvider>
  );
}
