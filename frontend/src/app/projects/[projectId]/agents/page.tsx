"use client";

import { AgentPanel } from "@/components/project-canvas/agent-panel";

export default function AgentsPage() {
  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-8 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold">AI Agents</h1>

          <p className="mt-2 text-sm text-zinc-400">
            Monitor and run the AI agents coordinating this project.
          </p>
        </div>

        <div className="max-w-3xl">
          <AgentPanel />
        </div>
      </div>
    </main>
  );
}
