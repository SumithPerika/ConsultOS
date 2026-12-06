"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Database,
  Save,
  Settings,
  Shield,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";

import { useProject } from "@/hooks/useProject";
import {
  deleteProject,
  ProjectOutputs,
  updateProject,
} from "@/services/project.service";
import { useWorkspaceStore } from "@/store/workspace";

const OUTPUT_LABELS: Array<{ key: keyof ProjectOutputs; label: string }> = [
  { key: "brd", label: "Business Requirements Document (BRD)" },
  { key: "prd", label: "Product Requirements Document (PRD)" },
  { key: "srs", label: "Software Requirements Specification (SRS)" },
  { key: "architecture", label: "Solution Architecture" },
  { key: "userStories", label: "User Stories" },
  { key: "uiFlows", label: "UI Flows" },
  { key: "testCases", label: "Test Cases" },
];

export default function SettingsPage() {
  const router = useRouter();
  const { project, loading, error } = useProject();
  const initializeWorkspace = useWorkspaceStore(
    (state) => state.initializeWorkspace
  );

  const [projectName, setProjectName] = useState("");
  const [clientName, setClientName] = useState("");
  const [industry, setIndustry] = useState("");
  const [description, setDescription] = useState("");
  const [discoveryNotes, setDiscoveryNotes] = useState("");
  const [timeline, setTimeline] = useState("");
  const [teamSize, setTeamSize] = useState<string>("");
  const [priority, setPriority] = useState<
    "low" | "medium" | "high" | "critical" | ""
  >("");
  const [outputs, setOutputs] = useState<ProjectOutputs>({
    brd: false,
    prd: false,
    srs: false,
    architecture: false,
    userStories: false,
    uiFlows: false,
    testCases: false,
  });

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!project) return;

    setProjectName(project.project_name);
    setClientName(project.client_name);
    setIndustry(project.industry);
    setDescription(project.description);
    setDiscoveryNotes(project.discovery_notes ?? "");
    setTimeline(project.timeline ?? "");
    setTeamSize(
      project.team_size !== null ? String(project.team_size) : ""
    );
    setPriority(project.priority ?? "");
    setOutputs(project.outputs);
    setSaveMessage(null);
    setSaveError(null);
  }, [project]);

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

  const handleSave = async () => {
    try {
      setSaving(true);
      setSaveMessage(null);
      setSaveError(null);

      const updated = await updateProject(project.id, {
        project_name: projectName.trim() || project.project_name,
        client_name: clientName.trim() || project.client_name,
        industry: industry.trim() || project.industry,
        description: description.trim() || project.description,
        discovery_notes: discoveryNotes,
        timeline: timeline.trim() || null,
        team_size: teamSize ? Number(teamSize) : null,
        priority: priority || null,
        outputs,
      });

      initializeWorkspace(updated.outputs, updated.id);
      setSaveMessage("Project settings saved.");
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Failed to save settings."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Delete "${project.project_name}" and all of its documents, requirements, epics, and deliverables?`
    );
    if (!confirmed) return;

    try {
      setDeleting(true);
      await deleteProject(project.id);
      router.push("/projects");
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Failed to delete project."
      );
      setDeleting(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-8 text-white">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
            <Settings className="h-5 w-5" />
          </div>

          <div>
            <h1 className="text-2xl font-semibold">Project Settings</h1>
            <p className="mt-1 text-sm text-zinc-400">
              Update project details, delivery parameters, and target
              deliverables for Project #{project.id}.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-white/10 bg-white/[0.03]">
            <div className="flex items-start gap-4 border-b border-white/10 p-6">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300">
                <SlidersHorizontal className="h-5 w-5" />
              </div>

              <div>
                <h2 className="text-base font-semibold">General</h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Core project configuration persisted in PostgreSQL.
                </p>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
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
                    value={projectName}
                    onChange={(event) => setProjectName(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/40"
                  />
                </div>

                <div>
                  <label
                    htmlFor="client-name"
                    className="text-sm font-medium text-zinc-200"
                  >
                    Client name
                  </label>
                  <input
                    id="client-name"
                    type="text"
                    value={clientName}
                    onChange={(event) => setClientName(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/40"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label
                    htmlFor="project-industry"
                    className="text-sm font-medium text-zinc-200"
                  >
                    Industry
                  </label>
                  <input
                    id="project-industry"
                    type="text"
                    value={industry}
                    onChange={(event) => setIndustry(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/40"
                  />
                </div>

                <div>
                  <label
                    htmlFor="project-timeline"
                    className="text-sm font-medium text-zinc-200"
                  >
                    Timeline
                  </label>
                  <input
                    id="project-timeline"
                    type="text"
                    placeholder="e.g. 1m"
                    value={timeline}
                    onChange={(event) => setTimeline(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/40"
                  />
                </div>

                <div>
                  <label
                    htmlFor="project-team-size"
                    className="text-sm font-medium text-zinc-200"
                  >
                    Team Size
                  </label>
                  <input
                    id="project-team-size"
                    type="number"
                    min={1}
                    value={teamSize}
                    onChange={(event) => setTeamSize(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/40"
                  />
                </div>

                <div>
                  <label
                    htmlFor="project-priority"
                    className="text-sm font-medium text-zinc-200"
                  >
                    Priority
                  </label>
                  <select
                    id="project-priority"
                    value={priority}
                    onChange={(event) =>
                      setPriority(
                        event.target.value as
                          | "low"
                          | "medium"
                          | "high"
                          | "critical"
                          | ""
                      )
                    }
                    className="mt-2 w-full rounded-xl border border-white/10 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/40"
                  >
                    <option value="">Not set</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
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
                  rows={3}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/40"
                />
              </div>

              <div>
                <label
                  htmlFor="discovery-notes"
                  className="text-sm font-medium text-zinc-200"
                >
                  Discovery notes
                </label>
                <textarea
                  id="discovery-notes"
                  rows={3}
                  value={discoveryNotes}
                  onChange={(event) => setDiscoveryNotes(event.target.value)}
                  placeholder="Stakeholder goals, constraints, or meeting notes..."
                  className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/40"
                />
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
                  Target Deliverables
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Enable or disable AI deliverables for this workspace.
                </p>
              </div>
            </div>

            <div className="grid gap-3 p-6 sm:grid-cols-2">
              {OUTPUT_LABELS.map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm"
                >
                  <span className="text-zinc-200">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(outputs[item.key])}
                    onChange={() =>
                      setOutputs((prev) => ({
                        ...prev,
                        [item.key]: !prev[item.key],
                      }))
                    }
                    className="h-4 w-4 accent-cyan-400"
                  />
                </label>
              ))}
            </div>
          </section>

          {saveMessage && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              {saveMessage}
            </div>
          )}

          {saveError && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {saveError}
            </div>
          )}

          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-500/20 bg-red-500/[0.04] p-6">
            <div className="flex items-start gap-3">
              <Shield className="mt-0.5 h-5 w-5 text-red-400" />
              <div>
                <h3 className="text-sm font-semibold text-red-200">
                  Danger Zone
                </h3>
                <p className="mt-1 text-xs text-red-200/70">
                  Permanently delete this project and its associated records.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/15 px-4 py-2 text-sm font-medium text-red-200 transition hover:bg-red-500/25 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              {deleting ? "Deleting..." : "Delete Project"}
            </button>
          </section>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-zinc-950 transition hover:bg-zinc-200 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
