"use client";

import { ArrowRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PanelCard } from "@/components/workspace/PanelCard";
import { useWorkspaceStore } from "@/store/workspace";

const nextSteps = {
  Discovery: {
    title: "Begin Discovery",
    description:
      "Upload client documents and let the AI Business Analyst extract requirements.",
    cta: "Start Discovery",
  },
  Requirements: {
    title: "Generate Requirements",
    description:
      "Review extracted requirements and prepare the BRD and PRD.",
    cta: "Open Requirements",
  },
  BRD: {
    title: "Generate BRD",
    description:
      "The Business Requirements Document is ready to be generated.",
    cta: "Generate BRD",
  },
  PRD: {
    title: "Generate PRD",
    description:
      "Generate the Product Requirements Document using approved requirements.",
    cta: "Generate PRD",
  },
  Architecture: {
    title: "Generate Architecture",
    description:
      "Create the Solution Architecture based on approved documents.",
    cta: "Generate Architecture",
  },
  Review: {
    title: "Review Deliverables",
    description:
      "Validate all generated documents before project completion.",
    cta: "Review Workspace",
  },
  Completed: {
    title: "Project Completed",
    description:
      "All deliverables have been generated successfully.",
    cta: "View Documents",
  },
} as const;

export function NextAction() {
  const phase = useWorkspaceStore((state) => state.phase);

  const action = nextSteps[phase];

  return (
    <PanelCard
      title="Next Action"
      subtitle="Recommended next step"
    >
      <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4">
        <div className="flex items-center gap-2 text-cyan-200">
          <Sparkles className="h-4 w-4" />

          <p className="text-sm font-semibold">
            {action.title}
          </p>
        </div>

        <p className="mt-2 text-sm text-zinc-300">
          {action.description}
        </p>

        <Button
          size="sm"
          className="mt-4"
        >
          {action.cta}

          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </PanelCard>
  );
}