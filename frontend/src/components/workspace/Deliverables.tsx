"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Download,
  Eye,
  FileText,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";

import { useWorkspace } from "@/context/WorkspaceContext";
import {
  DeliverableApiResponse,
  generateAllDeliverables,
  generateDeliverable,
  listDeliverables,
} from "@/services/workspace.service";
import { useWorkspaceStore } from "@/store/workspace";

export function Deliverables() {
  const { project } = useWorkspace();
  const setProgress = useWorkspaceStore((state) => state.setProgress);
  const setPhase = useWorkspaceStore((state) => state.setPhase);

  const [deliverables, setDeliverables] = useState<DeliverableApiResponse[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [generatingKey, setGeneratingKey] = useState<string | null>(null);
  const [generatingAll, setGeneratingAll] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewItem, setPreviewItem] =
    useState<DeliverableApiResponse | null>(null);

  const syncSummary = useCallback(
    (items: DeliverableApiResponse[]) => {
      const enabled = items.filter((item) => item.enabled);
      if (enabled.length === 0) {
        setProgress(0);
        return;
      }

      const avg = Math.round(
        enabled.reduce((sum, item) => sum + item.progress, 0) / enabled.length
      );
      setProgress(avg);

      const completed = enabled.filter(
        (item) => item.status === "completed"
      ).length;
      if (completed === enabled.length) {
        setPhase("Completed");
      } else if (completed > 0) {
        setPhase("Review");
      }
    },
    [setPhase, setProgress]
  );

  const loadDeliverables = useCallback(async () => {
    try {
      setError(null);
      const data = await listDeliverables(project.id);
      setDeliverables(data);
      syncSummary(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load deliverables."
      );
    } finally {
      setLoading(false);
    }
  }, [project.id, syncSummary]);

  useEffect(() => {
    setLoading(true);
    loadDeliverables();
  }, [loadDeliverables]);

  const hasActiveJobs = deliverables.some(
    (item) => item.status === "queued" || item.status === "running"
  );

  useEffect(() => {
    if (!hasActiveJobs) return;
    const timer = setInterval(() => {
      loadDeliverables();
    }, 3000);
    return () => clearInterval(timer);
  }, [hasActiveJobs, loadDeliverables]);

  const handleGenerateOne = async (key: string) => {
    try {
      setGeneratingKey(key);
      setError(null);
      const updated = await generateDeliverable(project.id, key);
      setDeliverables((prev) => {
        const next = prev.map((item) =>
          item.deliverable_key === key ? updated : item
        );
        syncSummary(next);
        return next;
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to generate deliverable."
      );
    } finally {
      setGeneratingKey(null);
    }
  };

  const handleGenerateAll = async () => {
    try {
      setGeneratingAll(true);
      setError(null);
      const updated = await generateAllDeliverables(project.id);
      setDeliverables(updated);
      syncSummary(updated);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to start batch generation."
      );
    } finally {
      setGeneratingAll(false);
    }
  };

  const handleDownload = (item: DeliverableApiResponse) => {
    if (!item.content_markdown) return;
    const blob = new Blob([item.content_markdown], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${project.project_name.toLowerCase().replace(/\s+/g, "-")}-${item.deliverable_key}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const enabledCount = deliverables.filter((item) => item.enabled).length;

  return (
    <section className="rounded-[2rem] border border-white/10 bg-zinc-950/70 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-cyan-400" />
          <h3 className="text-lg font-semibold text-white">Deliverables</h3>
        </div>

        {enabledCount > 0 && (
          <button
            type="button"
            onClick={handleGenerateAll}
            disabled={generatingAll || hasActiveJobs}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-400 disabled:opacity-50"
          >
            {generatingAll || hasActiveJobs ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {hasActiveJobs ? "Generating..." : "Generate All Enabled"}
          </button>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </div>
      )}

      <div className="mt-6 space-y-3">
        {loading ? (
          <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-zinc-500">
            Loading deliverables...
          </div>
        ) : deliverables.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 p-6 text-center">
            <p className="text-sm text-zinc-500">
              No deliverables initialized.
            </p>
          </div>
        ) : (
          deliverables.map((item) => {
            const isBusy =
              generatingKey === item.deliverable_key ||
              item.status === "running" ||
              item.status === "queued";

            return (
              <div
                key={item.deliverable_key}
                className="rounded-xl border border-white/5 bg-zinc-900/50 p-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <span className="text-sm text-zinc-200">{item.title}</span>
                    <p className="mt-0.5 text-[11px] text-zinc-500">
                      Agent: {item.assigned_agent}
                    </p>
                  </div>

                  {item.enabled ? (
                    <div className="flex shrink-0 items-center gap-2 text-emerald-400">
                      <CheckCircle2 className="h-5 w-5" />
                      <span className="text-xs font-medium">Enabled</span>
                    </div>
                  ) : (
                    <div className="flex shrink-0 items-center gap-2 text-zinc-600">
                      <Circle className="h-5 w-5" />
                      <span className="text-xs">Disabled</span>
                    </div>
                  )}
                </div>

                {item.enabled && (
                  <>
                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-cyan-400 transition-all"
                        style={{
                          width: `${Math.min(
                            Math.max(item.progress, 0),
                            100
                          )}%`,
                        }}
                      />
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="capitalize text-zinc-400">
                        {item.status} · {item.progress}%
                      </span>

                      <div className="flex items-center gap-2">
                        {item.content_markdown && (
                          <>
                            <button
                              type="button"
                              onClick={() => setPreviewItem(item)}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-zinc-200 transition hover:bg-white/10"
                            >
                              <Eye className="h-3 w-3" />
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownload(item)}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-zinc-200 transition hover:bg-white/10"
                            >
                              <Download className="h-3 w-3" />
                              .md
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            handleGenerateOne(item.deliverable_key)
                          }
                          disabled={isBusy}
                          className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-1 text-[11px] text-cyan-200 transition hover:bg-cyan-500/20 disabled:opacity-50"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Sparkles className="h-3 w-3" />
                          )}
                          {isBusy
                            ? "Working..."
                            : item.content_markdown
                            ? "Regenerate"
                            : "Generate"}
                        </button>
                      </div>
                    </div>

                    {item.error_message && (
                      <p className="mt-2 text-xs text-red-300">
                        {item.error_message}
                      </p>
                    )}
                  </>
                )}
              </div>
            );
          })
        )}
      </div>

      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-2xl border border-white/10 bg-zinc-950 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div>
                <h4 className="text-base font-semibold text-white">
                  {previewItem.title}
                </h4>
                <p className="text-xs text-zinc-400">
                  Authored by {previewItem.assigned_agent}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownload(previewItem)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/10"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                  aria-label="Close preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-6">
              <pre className="whitespace-pre-wrap font-sans text-sm leading-7 text-zinc-200">
                {previewItem.content_markdown}
              </pre>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
