"use client";

import {
  Bell,
  Database,
  Settings,
  Shield,
  SlidersHorizontal,
} from "lucide-react";

import { useProject } from "@/hooks/useProject";

export default function SettingsPage() {
  const { project, loading, error } = useProject();

  if (loading) {
    return (
      <main className="min-h-screen bg-zinc-950 px-6 py-8 text-white">
        <div className="mx-auto max-w-5xl text-sm text-zinc-400">
          Loading project settings...
        </div>
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="min-h-screen bg-zinc-950 px-6 py-8 text-white">
        <div className="mx-auto max-w-5xl text-sm text-red-400">
          {error ?? "Failed to load project settings."}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-8 text-white">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
              <Settings className="h-5 w-5" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold">
                Project Settings
              </h1>

              <p className="mt-1 text-sm text-zinc-400">
                Configure project behavior, AI processing, access,
                and notifications.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <section
            key={project.id}
            className="rounded-2xl border border-white/10 bg-white/[0.03]"
          >
            <div className="flex items-start gap-4 border-b border-white/10 p-6">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300">
                <SlidersHorizontal className="h-5 w-5" />
              </div>

              <div>
                <h2 className="text-base font-semibold">
                  General
                </h2>

                <p className="mt-1 text-sm text-zinc-500">
                  Basic project configuration for Project #{project.id}.
                </p>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <label
                  htmlFor="project-name"
                  className="text-sm font-medium text-zinc-200"
                >
                  Project name
                </label>

                <input
                  id="project-name"
                  type="text"
                  readOnly
                  value={project.project_name}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-cyan-400/40"
                />
              </div>

              <div>
                <label
                  htmlFor="project-description"
                  className="text-sm font-medium text-zinc-200"
                >
                  Project description
                </label>

                <textarea
                  id="project-description"
                  rows={4}
                  readOnly
                  value={project.description}
                  className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-cyan-400/40"
                />
              </div>

              <div className="grid gap-4 pt-2 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <p className="text-xs text-zinc-500">Client</p>
                  <p className="mt-1 text-sm font-medium text-white">
                    {project.client_name}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <p className="text-xs text-zinc-500">Industry</p>
                  <p className="mt-1 text-sm font-medium text-white">
                    {project.industry}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <p className="text-xs text-zinc-500">Priority</p>
                  <p className="mt-1 text-sm font-medium capitalize text-white">
                    {project.priority ?? "Not set"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03]">
            <div className="flex items-start gap-4 border-b border-white/10 p-6">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
                <Database className="h-5 w-5" />
              </div>

              <div>
                <h2 className="text-base font-semibold">
                  AI & Knowledge
                </h2>

                <p className="mt-1 text-sm text-zinc-500">
                  Configure how ConsultOS uses project knowledge.
                </p>
              </div>
            </div>

            <div className="divide-y divide-white/10">
              <div className="flex items-center justify-between gap-6 p-6">
                <div>
                  <p className="text-sm font-medium text-white">
                    Knowledge-grounded generation
                  </p>

                  <p className="mt-1 text-sm text-zinc-500">
                    Use uploaded project knowledge when generating
                    requirements and artifacts.
                  </p>
                </div>

                <div className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
                  Enabled
                </div>
              </div>

              <div className="flex items-center justify-between gap-6 p-6">
                <div>
                  <p className="text-sm font-medium text-white">
                    AI confidence tracking
                  </p>

                  <p className="mt-1 text-sm text-zinc-500">
                    Track confidence scores for AI-generated outputs.
                  </p>
                </div>

                <div className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
                  Enabled
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03]">
            <div className="flex items-start gap-4 border-b border-white/10 p-6">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
                <Bell className="h-5 w-5" />
              </div>

              <div>
                <h2 className="text-base font-semibold">
                  Notifications
                </h2>

                <p className="mt-1 text-sm text-zinc-500">
                  Control project activity notifications.
                </p>
              </div>
            </div>

            <div className="divide-y divide-white/10">
              <div className="flex items-center justify-between gap-6 p-6">
                <div>
                  <p className="text-sm font-medium text-white">
                    Agent activity
                  </p>

                  <p className="mt-1 text-sm text-zinc-500">
                    Receive updates when AI agents complete work.
                  </p>
                </div>

                <div className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
                  Enabled
                </div>
              </div>

              <div className="flex items-center justify-between gap-6 p-6">
                <div>
                  <p className="text-sm font-medium text-white">
                    Requirement updates
                  </p>

                  <p className="mt-1 text-sm text-zinc-500">
                    Receive notifications when requirements change.
                  </p>
                </div>

                <div className="rounded-full bg-zinc-500/10 px-3 py-1 text-xs font-medium text-zinc-400">
                  Disabled
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03]">
            <div className="flex items-start gap-4 border-b border-white/10 p-6">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-400/10 text-red-300">
                <Shield className="h-5 w-5" />
              </div>

              <div>
                <h2 className="text-base font-semibold">
                  Access & Security
                </h2>

                <p className="mt-1 text-sm text-zinc-500">
                  Project access and security controls.
                </p>
              </div>
            </div>

            <div className="divide-y divide-white/10">
              <div className="flex items-center justify-between gap-6 p-6">
                <div>
                  <p className="text-sm font-medium text-white">
                    Project access
                  </p>

                  <p className="mt-1 text-sm text-zinc-500">
                    Manage who can access this project.
                  </p>
                </div>

                <button
                  type="button"
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  Manage access
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}