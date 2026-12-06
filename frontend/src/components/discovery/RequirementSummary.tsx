"use client";

import { ClipboardList } from "lucide-react";

import { useDiscoveryStore } from "@/store/discovery";

export function RequirementSummary() {
  const requirements = useDiscoveryStore(
    (state) => state.requirements
  );

  return (
    <section className="rounded-[2rem] border border-white/10 bg-zinc-950/70 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
      <div className="flex items-center gap-2">
        <ClipboardList className="h-5 w-5 text-cyan-400" />

        <h3 className="text-lg font-semibold text-white">
          Requirement Summary
        </h3>
      </div>

      {requirements.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-white/10 p-8 text-center">
          <p className="text-sm text-zinc-400">
            Extracted requirements will appear here after AI discovery runs.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {requirements.map((requirement) => (
            <div
              key={requirement.id}
              className="rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">
                    {requirement.title}
                  </p>

                  <p className="mt-1 text-xs text-cyan-300">
                    {requirement.category}
                  </p>
                </div>

                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
                  {requirement.confidence}% confidence
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-zinc-400">
                {requirement.description}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}