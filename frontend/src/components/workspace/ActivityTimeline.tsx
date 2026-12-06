"use client";

import { useEffect, useState } from "react";
import { Activity } from "lucide-react";

import { PanelCard } from "@/components/workspace/PanelCard";
import { useWorkspace } from "@/context/WorkspaceContext";
import {
  ActivityLogApiResponse,
  listActivity,
} from "@/services/workspace.service";

export function ActivityTimeline() {
  const { project } = useWorkspace();
  const [activities, setActivities] = useState<ActivityLogApiResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const data = await listActivity(project.id);
        if (!cancelled) {
          setActivities(data);
        }
      } catch {
        // Leave empty on error.
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [project.id]);

  return (
    <PanelCard
      title="Activity Timeline"
      subtitle="Recent project activity"
    >
      <div className="space-y-4">
        {loading ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-sm text-zinc-500">
            Loading activity...
          </div>
        ) : activities.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center">
            <p className="text-sm text-zinc-500">
              No activity yet.
            </p>
          </div>
        ) : (
          activities.slice(0, 6).map((item) => (
            <div
              key={item.id}
              className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-400/20 text-cyan-200">
                <Activity className="h-4 w-4" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-white">
                    {item.title}
                  </p>

                  <span className="text-xs text-zinc-500">
                    {new Date(item.created_at).toLocaleString()}
                  </span>
                </div>

                <p className="mt-1 text-xs text-zinc-400">
                  {item.description}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </PanelCard>
  );
}
