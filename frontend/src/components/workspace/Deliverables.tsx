"use client";

import {
  CheckCircle2,
  Circle,
  FileText,
} from "lucide-react";

import { useWorkspaceStore } from "@/store/workspace";

export function Deliverables() {
  const deliverables = useWorkspaceStore(
    (state) => state.deliverables
  );

  return (
    <section className="rounded-[2rem] border border-white/10 bg-zinc-950/70 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
      <div className="flex items-center gap-2">
        <FileText className="h-5 w-5 text-cyan-400" />

        <h3 className="text-lg font-semibold text-white">
          Deliverables
        </h3>
      </div>

      <div className="mt-6 space-y-3">
        {deliverables.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 p-6 text-center">
            <p className="text-sm text-zinc-500">
              No deliverables initialized.
            </p>
          </div>
        ) : (
          deliverables.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-white/5 bg-zinc-900/50 p-4"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm text-zinc-200">
                  {item.name}
                </span>

                {item.enabled ? (
                  <div className="flex shrink-0 items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="h-5 w-5" />

                    <span className="text-xs font-medium">
                      Enabled
                    </span>
                  </div>
                ) : (
                  <div className="flex shrink-0 items-center gap-2 text-zinc-600">
                    <Circle className="h-5 w-5" />

                    <span className="text-xs">
                      Disabled
                    </span>
                  </div>
                )}
              </div>

              {item.enabled && (
                <>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-cyan-400 transition-all"
                      style={{
                        width: `${Math.min(
                          Math.max(item.progress, 0),
                          100
                        )}%`,
                      }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-zinc-500">
                      {item.status}
                    </span>

                    <span className="text-cyan-300">
                      {item.progress}%
                    </span>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
}