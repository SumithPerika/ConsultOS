"use client";

import { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  FileText,
  Sparkles,
} from "lucide-react";

import { PanelCard } from "@/components/workspace/PanelCard";
import {
  EpicApiResponse,
  EpicRequirement,
  listEpicRequirements,
  listEpics,
} from "@/services/epic.service";

interface EpicListProps {
  projectId: string | number;
  refreshKey?: number;
}

const priorityStyles: Record<string, string> = {
  high: "bg-red-500/10 text-red-300 border-red-400/20",
  medium: "bg-amber-500/10 text-amber-300 border-amber-400/20",
  low: "bg-emerald-500/10 text-emerald-300 border-emerald-400/20",
};

export function EpicList({ projectId, refreshKey = 0 }: EpicListProps) {
  const [epics, setEpics] = useState<EpicApiResponse[]>([]);
  const [expandedEpic, setExpandedEpic] = useState<number | null>(null);
  const [requirements, setRequirements] = useState<
    Record<number, EpicRequirement[]>
  >({});
  const [loading, setLoading] = useState(true);
  const [loadingRequirements, setLoadingRequirements] = useState<number | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadEpics() {
      try {
        setLoading(true);
        setError(null);

        const data = await listEpics(projectId);

        setEpics(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load project epics.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadEpics();
  }, [projectId, refreshKey]);

  async function toggleEpic(epicId: number) {
    if (expandedEpic === epicId) {
      setExpandedEpic(null);
      return;
    }

    setExpandedEpic(epicId);

    if (requirements[epicId]) {
      return;
    }

    try {
      setLoadingRequirements(epicId);

      const data = await listEpicRequirements(projectId, epicId);

      setRequirements((current) => ({
        ...current,
        [epicId]: data,
      }));
    } catch (err) {
      console.error("Failed to load epic requirements:", err);
    } finally {
      setLoadingRequirements(null);
    }
  }

  if (loading) {
    return (
      <PanelCard
        title="Product Epics"
        subtitle="AI-generated capabilities and requirements"
      >
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-cyan-400" />
          <p className="text-sm text-zinc-400">
            Loading project epics...
          </p>
        </div>
      </PanelCard>
    );
  }

  if (error) {
    return (
      <PanelCard
        title="Product Epics"
        subtitle="AI-generated capabilities and requirements"
      >
        <div className="rounded-2xl border border-red-400/20 bg-red-400/10 p-5">
          <p className="text-sm font-medium text-red-300">
            Unable to load epics
          </p>

          <p className="mt-2 text-sm text-red-200/70">
            {error}
          </p>
        </div>
      </PanelCard>
    );
  }

  return (
    <PanelCard
      title="Product Epics"
      subtitle={`${epics.length} epics generated for this project`}
    >
      <div className="space-y-3">
        {epics.map((epic) => {
          const isExpanded = expandedEpic === epic.id;
          const epicRequirements = requirements[epic.id] ?? [];

          return (
            <div
              key={epic.id}
              className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
            >
              <button
                type="button"
                onClick={() => toggleEpic(epic.id)}
                className="w-full p-4 text-left transition hover:bg-white/[0.04]"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-white">
                        {epic.title}
                      </h3>

                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] ${
                          priorityStyles[
                            epic.priority.toLowerCase()
                          ] ??
                          "border-white/10 bg-white/5 text-zinc-300"
                        }`}
                      >
                        {epic.priority}
                      </span>

                      {epic.source === "ai" && (
                        <span className="flex items-center gap-1 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-0.5 text-[11px] text-cyan-300">
                          <Sparkles className="h-3 w-3" />
                          AI
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-sm leading-6 text-zinc-400">
                      {epic.description}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-zinc-500">
                      <span>Status: {epic.status}</span>

                      {epic.ai_confidence !== null && (
                        <span>
                          AI confidence: {epic.ai_confidence}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>

              {isExpanded && (
                <div className="border-t border-white/10 bg-black/10 p-4">
                  {loadingRequirements === epic.id ? (
                    <div className="flex items-center gap-2 py-3 text-sm text-zinc-500">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-cyan-400" />
                      Loading requirements...
                    </div>
                  ) : epicRequirements.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="text-sm text-zinc-500">
                        No requirements are linked to this epic yet.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="mb-3 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-cyan-300" />

                        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                          Requirements ({epicRequirements.length})
                        </p>
                      </div>

                      {epicRequirements.map((requirement) => (
                        <div
                          key={requirement.id}
                          className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-medium text-white">
                                {requirement.title}
                              </p>

                              <p className="mt-1 text-xs text-zinc-500">
                                Requirement #{requirement.id}
                              </p>
                            </div>

                            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-zinc-400">
                              {requirement.requirement_type}
                            </span>
                          </div>

                          <p className="mt-3 text-sm leading-6 text-zinc-400">
                            {requirement.description}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-3 text-xs text-zinc-500">
                            <span>
                              Priority: {requirement.priority}
                            </span>

                            <span>
                              Source: {requirement.source}
                            </span>

                            <span>
                              Status: {requirement.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </PanelCard>
  );
}