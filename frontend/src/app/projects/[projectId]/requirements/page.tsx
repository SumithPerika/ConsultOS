"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useParams } from "next/navigation";

import { EpicList } from "@/components/project-canvas/EpicList";
import { generateEpics } from "@/services/epic.service";
import {
  createRequirement,
  deleteRequirement,
  listRequirements,
  updateRequirement,
  type RequirementApiResponse,
} from "@/services/requirement.service";

export default function RequirementsPage() {
  const params = useParams();
  const projectId = params.projectId as string;

  const [requirements, setRequirements] = useState<RequirementApiResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [epicsRefreshKey, setEpicsRefreshKey] = useState(0);
  const [generatingEpics, setGeneratingEpics] = useState(false);
  const [epicActionMessage, setEpicActionMessage] = useState<string | null>(
    null
  );

  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newType, setNewType] = useState("functional");
  const [newPriority, setNewPriority] = useState("medium");
  const [submitting, setSubmitting] = useState(false);

  const loadRequirements = useCallback(async () => {
    if (!projectId) return;

    try {
      setLoading(true);
      setError(null);

      const data = await listRequirements(projectId);
      setRequirements(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load requirements."
      );
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadRequirements();
  }, [loadRequirements]);

  const handleCreateRequirement = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) return;

    try {
      setSubmitting(true);
      setError(null);
      const created = await createRequirement(projectId, {
        title: newTitle.trim(),
        description: newDescription.trim(),
        requirement_type: newType,
        priority: newPriority,
      });
      setRequirements((prev) => [...prev, created]);
      setNewTitle("");
      setNewDescription("");
      setNewType("functional");
      setNewPriority("medium");
      setShowModal(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create requirement."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (
    requirementId: number,
    status: string
  ) => {
    try {
      const updated = await updateRequirement(projectId, requirementId, {
        status,
      });
      setRequirements((prev) =>
        prev.map((item) => (item.id === requirementId ? updated : item))
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update requirement."
      );
    }
  };

  const handleDeleteRequirement = async (requirementId: number) => {
    try {
      await deleteRequirement(projectId, requirementId);
      setRequirements((prev) =>
        prev.filter((item) => item.id !== requirementId)
      );
      setEpicsRefreshKey((k) => k + 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete requirement."
      );
    }
  };

  const handleGenerateEpics = async () => {
    try {
      setGeneratingEpics(true);
      setEpicActionMessage(null);
      setError(null);
      const res = await generateEpics(projectId, true);
      setEpicActionMessage(
        `Generated ${res.epics_created} epic(s) and assigned ${res.requirements_assigned} requirement(s).`
      );
      setEpicsRefreshKey((k) => k + 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate epics."
      );
    } finally {
      setGeneratingEpics(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-8 text-white">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Requirements & Epics</h1>

            <p className="mt-2 text-sm text-zinc-400">
              Review, validate, and group requirements into AI-synthesized
              epics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleGenerateEpics}
              disabled={generatingEpics || requirements.length === 0}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-2.5 text-sm font-medium text-cyan-200 transition hover:bg-cyan-400/20 disabled:opacity-50"
            >
              {generatingEpics ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {generatingEpics ? "Generating Epics..." : "Generate Epics with AI"}
            </button>

            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-zinc-950 transition hover:bg-zinc-200"
            >
              <Plus className="h-4 w-4" />
              Add requirement
            </button>
          </div>
        </div>

        {epicActionMessage && (
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {epicActionMessage}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-sm text-zinc-400">Total requirements</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              {requirements.length}
            </p>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-sm text-zinc-400">Functional</p>
            <p className="mt-2 text-2xl font-semibold text-cyan-300">
              {
                requirements.filter(
                  (requirement) =>
                    requirement.requirement_type.toLowerCase() === "functional"
                ).length
              }
            </p>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-sm text-zinc-400">High priority</p>
            <p className="mt-2 text-2xl font-semibold text-amber-300">
              {
                requirements.filter(
                  (requirement) =>
                    requirement.priority.toLowerCase() === "high"
                ).length
              }
            </p>
          </section>
        </div>

        <EpicList projectId={projectId} refreshKey={epicsRefreshKey} />

        {loading && (
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-8">
            <div className="flex items-center gap-3 text-zinc-300">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-600 border-t-white" />
              <p className="text-sm">Loading requirements...</p>
            </div>
          </section>
        )}

        {!loading && error && (
          <section className="rounded-2xl border border-red-400/20 bg-red-400/5 p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 text-red-300" />
              <div>
                <h2 className="text-sm font-semibold text-red-200">
                  Requirement operation failed
                </h2>
                <p className="mt-1 text-sm text-red-200/70">{error}</p>
              </div>
            </div>
          </section>
        )}

        {!loading && !error && requirements.length === 0 && (
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-10">
            <div className="mx-auto flex max-w-lg flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-zinc-400">
                <FileText className="h-7 w-7" />
              </div>

              <h2 className="mt-5 text-lg font-semibold">
                No requirements yet
              </h2>

              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Requirements generated from discovery or added manually will
                appear here.
              </p>
            </div>
          </section>
        )}

        {!loading && requirements.length > 0 && (
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
            <div className="border-b border-white/10 px-6 py-4">
              <h2 className="text-base font-semibold">Project Requirements</h2>
              <p className="mt-1 text-sm text-zinc-500">
                Requirements currently stored for this project.
              </p>
            </div>

            <div className="divide-y divide-white/10">
              {requirements.map((requirement) => (
                <article
                  key={requirement.id}
                  className="px-6 py-5 transition hover:bg-white/[0.02]"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-white">
                          {requirement.title}
                        </h3>

                        <span className="rounded-full bg-cyan-400/10 px-2.5 py-1 text-xs text-cyan-300">
                          {requirement.requirement_type}
                        </span>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs ${
                            requirement.priority.toLowerCase() === "high"
                              ? "bg-amber-400/10 text-amber-300"
                              : requirement.priority.toLowerCase() ===
                                  "critical"
                                ? "bg-red-400/10 text-red-300"
                                : "bg-zinc-500/10 text-zinc-300"
                          }`}
                        >
                          {requirement.priority}
                        </span>
                      </div>

                      <p className="mt-3 whitespace-pre-line text-sm leading-6 text-zinc-400">
                        {requirement.description}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-500">
                        <span>ID: {requirement.id}</span>
                        <span>Source: {requirement.source}</span>
                        <span>Status: {requirement.status}</span>

                        {requirement.knowledge_source_id !== null && (
                          <span>
                            Knowledge source: {requirement.knowledge_source_id}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <select
                        id={`requirement-status-${requirement.id}`}
                        name={`requirement-status-${requirement.id}`}
                        aria-label={`Status for ${requirement.title}`}
                        value={requirement.status}
                        onChange={(event) =>
                          handleStatusChange(requirement.id, event.target.value)
                        }
                        className="rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-200 outline-none"
                      >
                        <option value="draft">draft</option>
                        <option value="approved">approved</option>
                        <option value="rejected">rejected</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleDeleteRequirement(requirement.id)}
                        className="rounded-lg border border-red-500/20 bg-red-500/10 p-1.5 text-red-300 transition hover:bg-red-500/20"
                        title="Delete requirement"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleCreateRequirement}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-white/10 bg-zinc-950 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                Add Requirement
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label
                htmlFor="req-title"
                className="text-xs font-medium text-zinc-300"
              >
                Title
              </label>
              <input
                id="req-title"
                required
                value={newTitle}
                onChange={(event) => setNewTitle(event.target.value)}
                placeholder="e.g. Role-based access control"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400/40"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="req-type"
                  className="text-xs font-medium text-zinc-300"
                >
                  Type
                </label>
                <select
                  id="req-type"
                  value={newType}
                  onChange={(event) => setNewType(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none"
                >
                  <option value="functional">functional</option>
                  <option value="non_functional">non_functional</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="req-priority"
                  className="text-xs font-medium text-zinc-300"
                >
                  Priority
                </label>
                <select
                  id="req-priority"
                  value={newPriority}
                  onChange={(event) => setNewPriority(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none"
                >
                  <option value="low">low</option>
                  <option value="medium">medium</option>
                  <option value="high">high</option>
                  <option value="critical">critical</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="req-desc"
                className="text-xs font-medium text-zinc-300"
              >
                Description
              </label>
              <textarea
                id="req-desc"
                required
                rows={4}
                value={newDescription}
                onChange={(event) => setNewDescription(event.target.value)}
                placeholder="Describe the expected system behavior..."
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400/40"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-zinc-200 disabled:opacity-50"
              >
                {submitting ? "Saving..." : "Save Requirement"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
