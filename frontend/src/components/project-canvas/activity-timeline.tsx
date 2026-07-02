import { Activity } from "lucide-react";

import { PanelCard } from "@/components/project-canvas/panel-card";
import { activityTimeline } from "@/data/mock/project-canvas";

export function ActivityTimeline() {
  return (
    <PanelCard title="Activity Timeline" subtitle="Recent progress">
      <div className="space-y-4">
        {activityTimeline.map((item) => (
          <div key={item.title} className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-400/20 text-cyan-200">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium text-white">{item.title}</p>
                <span className="text-xs text-zinc-500">{item.time}</span>
              </div>
              <p className="mt-1 text-sm text-zinc-400">{item.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </PanelCard>
  );
}
