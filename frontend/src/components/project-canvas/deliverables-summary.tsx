import { CheckCircle2, FileText } from "lucide-react";

import { PanelCard } from "@/components/project-canvas/panel-card";
import { deliverables } from "@/data/mock/project-canvas";

export function DeliverablesSummary() {
  return (
    <PanelCard title="Deliverables Summary" subtitle="Latest artifacts">
      <div className="space-y-3">
        {deliverables.map((deliverable) => (
          <div key={deliverable.name} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-400/20 text-cyan-200">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">{deliverable.name}</p>
                <p className="text-xs text-zinc-500">{deliverable.type}</p>
              </div>
            </div>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
        ))}
      </div>
    </PanelCard>
  );
}
