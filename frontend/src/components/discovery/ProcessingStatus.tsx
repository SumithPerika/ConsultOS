"use client";

import {
  Brain,
  CheckCircle2,
  Loader2,
  ScanText,
  Search,
  UploadCloud,
} from "lucide-react";

import { useDiscoveryStore } from "@/store/discovery";

const stages = [
  {
    key: "Uploading",
    label: "Uploading Files",
    icon: UploadCloud,
  },
  {
    key: "OCR",
    label: "OCR Processing",
    icon: ScanText,
  },
  {
    key: "Reading",
    label: "Reading Documents",
    icon: Search,
  },
  {
    key: "Analyzing",
    label: "AI Analysis",
    icon: Brain,
  },
  {
    key: "Extracting",
    label: "Extracting Requirements",
    icon: Loader2,
  },
  {
    key: "GeneratingQuestions",
    label: "Generating Questions",
    icon: Brain,
  },
  {
    key: "Completed",
    label: "Discovery Complete",
    icon: CheckCircle2,
  },
] as const;

export function ProcessingStatus() {
  const stage = useDiscoveryStore(
    (state) => state.processingStage
  );

  const progress = useDiscoveryStore(
    (state) => state.processingProgress
  );

  return (
    <section className="rounded-[2rem] border border-white/10 bg-zinc-950/70 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">

      <div className="flex items-center justify-between">

        <div>
          <h3 className="text-lg font-semibold text-white">
            AI Processing
          </h3>

          <p className="mt-1 text-sm text-zinc-400">
            Current Stage:{" "}
            <span className="font-medium text-cyan-300">
              {stage}
            </span>
          </p>
        </div>

        <div className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300">
          {progress}%
        </div>

      </div>

      <div className="mt-6 h-2 overflow-hidden rounded-full bg-zinc-800">
        <div
          className="h-full rounded-full bg-cyan-400 transition-all duration-500"
          style={{
            width: `${progress}%`,
          }}
        />
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">

        {stages.map((item) => {
          const Icon = item.icon;

          const active = stage === item.key;

          const completed =
            progress === 100 &&
            item.key === "Completed";

          return (
            <div
              key={item.key}
              className={`rounded-2xl border p-4 transition ${
                active
                  ? "border-cyan-500/30 bg-cyan-500/10"
                  : "border-white/10 bg-zinc-900/60"
              }`}
            >
              <div className="flex items-center gap-3">

                <Icon
                  className={`h-5 w-5 ${
                    completed
                      ? "text-emerald-400"
                      : active
                      ? "text-cyan-300"
                      : "text-zinc-500"
                  } ${active ? "animate-pulse" : ""}`}
                />

                <span
                  className={`text-sm ${
                    active
                      ? "text-white"
                      : "text-zinc-400"
                  }`}
                >
                  {item.label}
                </span>

              </div>
            </div>
          );
        })}

      </div>

    </section>
  );
}