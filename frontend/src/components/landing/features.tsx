"use client";

import {
  BrainCircuit,
  FileText,
  MessagesSquare,
  Search,
  ShieldCheck,
  Workflow,
} from "lucide-react";

const features = [
  {
    title: "Business Analyst Agent",
    subtitle: "Requirement Gathering",
    points: ["BRDs", "User Stories", "Acceptance Criteria"],
    icon: BrainCircuit,
  },
  {
    title: "Solution Architect Agent",
    subtitle: "Architecture",
    points: ["API Design", "Database", "Integrations"],
    icon: Workflow,
  },
  {
    title: "Project Manager Agent",
    subtitle: "Sprint Planning",
    points: ["Timeline", "Risks", "Dependencies"],
    icon: ShieldCheck,
  },
  {
    title: "Documentation Agent",
    subtitle: "SOW",
    points: ["Proposal", "Technical Documentation", "Meeting Notes"],
    icon: FileText,
  },
  {
    title: "Research Agent",
    subtitle: "Competitor Analysis",
    points: ["Industry Research", "Regulations", "AI Opportunities"],
    icon: Search,
  },
  {
    title: "Knowledge Base Agent",
    subtitle: "Semantic Search",
    points: ["Project Memory", "Reusable Templates"],
    icon: MessagesSquare,
  },
];

export function Features() {
  return (
    <section id="solutions" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-cyan-300">Features</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Built for consulting teams who want depth without friction.
        </h2>
        <p className="mt-4 text-lg text-zinc-400">
          Every layer of ConsultOS is designed to remove busywork and make strategic execution feel effortless.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <div key={feature.title} className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-cyan-400/20 text-cyan-200">
                <Icon className="h-6 w-6" />
              </div>
              <p className="mt-5 text-sm font-medium uppercase tracking-[0.25em] text-cyan-300">
                {feature.subtitle}
              </p>
              <h3 className="mt-2 text-xl font-semibold text-white">{feature.title}</h3>
              <ul className="mt-4 space-y-2 text-sm leading-7 text-zinc-400">
                {feature.points.map((point) => (
                  <li key={point} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
