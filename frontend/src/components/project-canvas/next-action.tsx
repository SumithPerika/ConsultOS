import { ArrowRight, Sparkles } from "lucide-react";

import { PanelCard } from "@/components/project-canvas/panel-card";
import { Button } from "@/components/ui/button";
import { nextAction } from "@/data/mock/project-canvas";

export function NextAction() {
  return (
    <PanelCard title="Next Action" subtitle="What the team should tackle next">
      <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4">
        <div className="flex items-center gap-2 text-cyan-200">
          <Sparkles className="h-4 w-4" />
          <p className="text-sm font-semibold">{nextAction.title}</p>
        </div>
        <p className="mt-2 text-sm text-zinc-300">{nextAction.description}</p>
        <Button size="sm" className="mt-4">
          {nextAction.cta}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </PanelCard>
  );
}
