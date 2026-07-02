import { ActivityTimeline } from "@/components/project-canvas/activity-timeline";
import { DeliverablesSummary } from "@/components/project-canvas/deliverables-summary";
import { NextAction } from "@/components/project-canvas/next-action";
import { OpenQuestions } from "@/components/project-canvas/open-questions";
import { ProjectHealth } from "@/components/project-canvas/project-health";
import { ProjectHeader } from "@/components/project-canvas/project-header";
import { RequirementsSummary } from "@/components/project-canvas/requirements-summary";

export function Workspace() {
  return (
    <div className="space-y-6">
      <ProjectHeader />

      <div className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
        <div className="space-y-6">
          <ProjectHealth />
          <NextAction />
        </div>
        <DeliverablesSummary />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <RequirementsSummary />
        <OpenQuestions />
      </div>

      <ActivityTimeline />
    </div>
  );
}
