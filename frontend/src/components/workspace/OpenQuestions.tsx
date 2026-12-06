"use client";

import { AlertCircle } from "lucide-react";

import { PanelCard } from "@/components/workspace/PanelCard";
import { useWorkspaceStore } from "@/store/workspace";

export function OpenQuestions() {
  const phase = useWorkspaceStore((state) => state.phase);

  const questions: Record<string, string[]> = {
    Discovery: [
      "Have all stakeholder documents been uploaded?",
      "Are there missing business requirements?",
      "Do we need stakeholder interviews?",
    ],
    Requirements: [
      "Are functional requirements approved?",
      "Have non-functional requirements been captured?",
      "Are assumptions documented?",
    ],
    BRD: [
      "Has the BRD been reviewed?",
      "Are all business goals covered?",
    ],
    PRD: [
      "Are user journeys complete?",
      "Have acceptance criteria been defined?",
    ],
    Architecture: [
      "Has the solution architecture been validated?",
      "Are integrations finalized?",
    ],
    Review: [
      "Are all deliverables approved?",
      "Is the client review complete?",
    ],
    Completed: [
      "No open questions remaining.",
    ],
  };

  const currentQuestions = questions[phase] ?? [];

  return (
    <PanelCard
      title="Open Questions"
      subtitle="Decision points requiring attention"
    >
      <div className="space-y-3">
        {currentQuestions.map((question) => (
          <div
            key={question}
            className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 text-amber-300" />

            <p className="text-sm text-zinc-300">
              {question}
            </p>
          </div>
        ))}
      </div>
    </PanelCard>
  );
}