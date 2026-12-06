"use client";

import { Activity, CheckCircle2, Clock3 } from "lucide-react";

const activityItems = [
  {
    title: "Requirements synchronized",
    description:
      "Project requirements were synchronized with the current project workspace.",
    time: "Recently",
    status: "completed",
  },
  {
    title: "Epic structure generated",
    description:
      "AI-generated epics were added to the project for further validation.",
    time: "Recently",
    status: "completed",
  },
  {
    title: "Project workspace initialized",
    description:
      "The ConsultOS project workspace was initialized and is ready for analysis.",
    time: "Recently",
    status: "completed",
  },
];

export default function ActivityPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Activity</h1>

        <p className="mt-1 text-sm text-zinc-400">
          Track recent project activity, AI actions, and workspace updates.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-zinc-950/60 p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
            <Activity className="h-5 w-5" />
          </div>

          <div>
            <h2 className="text-base font-semibold text-white">
              Recent Activity
            </h2>

            <p className="text-sm text-zinc-500">
              Latest events from this project.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {activityItems.map((item) => (
            <div
              key={item.title}
              className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
            >
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-medium text-white">
                    {item.title}
                  </h3>

                  <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                    <Clock3 className="h-3.5 w-3.5" />
                    {item.time}
                  </div>
                </div>

                <p className="mt-1 text-sm leading-6 text-zinc-400">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}