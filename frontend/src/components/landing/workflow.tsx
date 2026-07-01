"use client";

import { motion } from "framer-motion";
import { ArrowDown, ClipboardList, FileText, Layers3, Rocket, Workflow as WorkflowIcon } from "lucide-react";

const steps = [
  {
    title: "Discovery Call",
    description: "Align stakeholders, capture problem statements, and define success outcomes.",
    icon: ClipboardList,
  },
  {
    title: "Requirement Analysis",
    description: "Translate conversations into structured requirements, epics, and acceptance criteria.",
    icon: Layers3,
  },
  {
    title: "Business Rules",
    description: "Formalize logic, policies, constraints, and decision points for implementation.",
    icon: WorkflowIcon,
  },
  {
    title: "Solution Architecture",
    description: "Shape the system design, integrations, data flows, and delivery blueprint.",
    icon: Rocket,
  },
  {
    title: "Documentation",
    description: "Produce clear project documentation, handoff notes, and implementation references.",
    icon: FileText,
  },
  {
    title: "Development Ready",
    description: "Hand off a complete, actionable package that engineering teams can build from.",
    icon: ArrowDown,
  },
];

export function Workflow() {
  return (
    <section id="product" className="border-y border-white/10 bg-zinc-900/60">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-cyan-300">Workflow</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            From discovery to development-ready delivery.
          </h2>
          <p className="mt-4 text-lg leading-8 text-zinc-400">
            ConsultOS guides every engagement through the real consulting lifecycle so ideas become actionable solutions with less ambiguity.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
                className="relative rounded-3xl border border-white/10 bg-zinc-950/70 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-cyan-400/20 text-cyan-200">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-sm text-zinc-500">0{index + 1}</span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-zinc-400">{step.description}</p>
                {index < steps.length - 1 ? (
                  <div className="mt-6 flex items-center justify-center text-cyan-300 md:hidden">
                    <ArrowDown className="h-4 w-4" />
                  </div>
                ) : null}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
