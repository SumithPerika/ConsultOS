"use client";

import { Activity } from "lucide-react";

import { PanelCard } from "@/components/workspace/PanelCard";
import { useWorkspaceStore } from "@/store/workspace";

export function ActivityTimeline() {
  const activities = useWorkspaceStore((state) => state.activities);

  return (
    <PanelCard
      title="Activity Timeline"
      subtitle="Recent project activity"
    >
      <div className="space-y-4">
        {activities.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center">
            <p className="text-sm text-zinc-500">
              No activity yet.
            </p>
          </div>
        ) : (
          activities.map((item) => (
            <div
              key={item.id}
              className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-400/20 text-cyan-200">
                <Activity className="h-4 w-4" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-white">
                    {item.title}
                  </p>

                  <span className="text-xs text-zinc-500">
                    {item.time}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </PanelCard>
  );
}