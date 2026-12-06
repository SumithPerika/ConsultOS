import {
  Activity,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Sparkles,
} from "lucide-react";

import { PanelCard } from "@/components/workspace/PanelCard";
import { Button } from "@/components/ui/button";

const artifacts = [
  { name: "Discovery Summary", type: "Document" },
  { name: "Architecture Blueprint", type: "Diagram" },
  { name: "Project Plan", type: "Plan" },
];

const questions = [
  "Which integrations require priority sequencing?",
  "Should the client portal support SSO first?",
];

const timeline = [
  {
    title: "Discovery completed",
    time: "2h ago",
    detail: "Stakeholder calls and goals captured.",
  },
  {
    title: "Requirements synced",
    time: "1h ago",
    detail: "Business rules refined with analysts.",
  },
  {
    title: "Architecture review queued",
    time: "Just now",
    detail: "System boundaries identified for next pass.",
  },
];

export function ProjectCanvas() {
  return (
    <div className="space-y-6">
      <PanelCard
        title="Client Portal Modernization"
        subtitle="Fintech • Strategic initiative"
      >
        <div className="flex flex-col gap-5">
          <p className="max-w-3xl text-sm leading-6 text-zinc-300">
            Delivery momentum is steady. The team is aligned on scope and
            ready to move into architecture handoff.
          </p>

          <div className="flex flex-wrap gap-3">
            <Button size="sm">Share update</Button>

            <Button
              size="sm"
              variant="secondary"
              className="border border-white/10 bg-transparent text-white hover:bg-white/10"
            >
              Invite reviewer
            </Button>
          </div>
        </div>
      </PanelCard>

      <div className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
        <div className="space-y-6">
          <PanelCard title="Health Card" subtitle="Engagement pulse">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm text-zinc-400">Score</p>

                <p className="mt-2 text-2xl font-semibold text-white">
                  92/100
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm text-zinc-400">Risk</p>

                <p className="mt-2 text-2xl font-semibold text-amber-300">
                  Low
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm text-zinc-400">Velocity</p>

                <p className="mt-2 text-2xl font-semibold text-cyan-300">
                  +14%
                </p>
              </div>
            </div>
          </PanelCard>

          <PanelCard
            title="Next Action"
            subtitle="What needs attention now"
          >
            <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4">
              <div className="flex items-center gap-2 text-cyan-200">
                <Sparkles className="h-4 w-4" />

                <p className="text-sm font-semibold">
                  Finalize solution architecture draft
                </p>
              </div>

              <p className="mt-2 text-sm text-zinc-300">
                Convert the validated requirements into a structured
                architecture proposal with integration notes.
              </p>

              <Button size="sm" className="mt-4">
                Open action
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </PanelCard>
        </div>

        <PanelCard
          title="Recent Artifacts"
          subtitle="Latest deliverables"
        >
          <div className="space-y-3">
            {artifacts.map((artifact) => (
              <div
                key={artifact.name}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-400/20 text-cyan-200">
                    <FileText className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-white">
                      {artifact.name}
                    </p>

                    <p className="text-xs text-zinc-500">
                      {artifact.type}
                    </p>
                  </div>
                </div>

                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              </div>
            ))}
          </div>
        </PanelCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <PanelCard
          title="Open Questions"
          subtitle="Decision points"
        >
          <div className="space-y-3">
            {questions.map((question) => (
              <div
                key={question}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 text-amber-300" />

                <p className="text-sm text-zinc-300">
                  {question}
                </p>
              </div>
            ))}
          </div>
        </PanelCard>

        <PanelCard
          title="Activity Timeline"
          subtitle="Recent progress"
        >
          <div className="space-y-4">
            {timeline.map((item) => (
              <div
                key={item.title}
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
                      {item.time}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-zinc-400">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </PanelCard>
      </div>
    </div>
  );
}
