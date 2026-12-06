"use client";

import { Lightbulb, AlertTriangle, Info, Search } from "lucide-react";

import { useDiscoveryStore } from "@/store/discovery";

const insightIconMap = {
  Risk: AlertTriangle,
  Warning: AlertTriangle,
  Suggestion: Lightbulb,
  "Missing Information": Search,
};

export function AIInsights() {
  const insights = useDiscoveryStore((state) => state.insights);

  return (
    <section className="rounded-[2rem] border border-white/10 bg-zinc-950/70 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
      <div className="flex items-center gap-2">
        <Info className="h-5 w-5 text-violet-400" />

        <h3 className="text-lg font-semibold text-white">
          AI Insights
        </h3>
      </div>

      {insights.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-white/10 p-8 text-center">
          <p className="text-sm text-zinc-400">
            AI insights will appear here after document analysis.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {insights.map((insight) => {
            const Icon = insightIconMap[insight.type] ?? Info;

            return (
              <div
                key={insight.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <div className="flex items-start gap-3">
                  <Icon className="mt-0.5 h-5 w-5 text-violet-300" />

                  <div>
                    <p className="text-sm font-semibold text-white">
                      {insight.title}
                    </p>

                    <p className="mt-1 text-xs text-violet-300">
                      {insight.type}
                    </p>

                    <p className="mt-3 text-sm leading-6 text-zinc-400">
                      {insight.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}