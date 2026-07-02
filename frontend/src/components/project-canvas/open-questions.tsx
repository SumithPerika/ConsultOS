import { AlertCircle } from "lucide-react";

import { PanelCard } from "@/components/project-canvas/panel-card";
import { openQuestions } from "@/data/mock/project-canvas";

export function OpenQuestions() {
  return (
    <PanelCard title="Open Questions" subtitle="Decision points">
      <div className="space-y-3">
        {openQuestions.map((question) => (
          <div key={question} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
            <AlertCircle className="mt-0.5 h-4 w-4 text-amber-300" />
            <p className="text-sm text-zinc-300">{question}</p>
          </div>
        ))}
      </div>
    </PanelCard>
  );
}
