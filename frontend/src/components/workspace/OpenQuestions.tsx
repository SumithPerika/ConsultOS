"use client";

import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";

import { PanelCard } from "@/components/workspace/PanelCard";
import { useWorkspace } from "@/context/WorkspaceContext";
import { listAnalysis } from "@/services/workspace.service";
import { useWorkspaceStore } from "@/store/workspace";

const phaseQuestions: Record<string, string[]> = {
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
  Completed: ["No open questions remaining."],
};

export function OpenQuestions() {
  const { project } = useWorkspace();
  const phase = useWorkspaceStore((state) => state.phase);
  const [aiQuestions, setAiQuestions] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const analyses = await listAnalysis(project.id);
        if (!cancelled && analyses.length > 0) {
          const questions =
            analyses[0].result.clarification_questions ?? [];
          setAiQuestions(
            questions
              .map((item) => item.question)
              .filter((q): q is string => Boolean(q))
          );
        }
      } catch {
        // Keep phase fallback questions.
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [project.id]);

  const currentQuestions =
    aiQuestions.length > 0 ? aiQuestions : phaseQuestions[phase] ?? [];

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
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />

            <p className="text-sm text-zinc-300">{question}</p>
          </div>
        ))}
      </div>
    </PanelCard>
  );
}
