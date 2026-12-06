"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";

import { AIInsights } from "@/components/discovery/AIInsights";
import { ClarificationPanel } from "@/components/discovery/ClarificationPanel";
import { ProcessingStatus } from "@/components/discovery/ProcessingStatus";
import { RequirementSummary } from "@/components/discovery/RequirementSummary";
import { UploadedFiles } from "@/components/discovery/UploadedFiles";
import { UploadZone } from "@/components/discovery/UploadZone";
import { VoiceCapturePanel } from "@/components/discovery/VoiceCapturePanel";
import { listRequirements } from "@/services/requirement.service";
import {
  listAnalysis,
  listJobs,
  runDiscovery,
} from "@/services/workspace.service";
import { useDiscoveryStore } from "@/store/discovery";
import { AIInsight, ProcessingStage } from "@/types/discovery";

const VALID_INSIGHT_TYPES = new Set<AIInsight["type"]>([
  "Risk",
  "Warning",
  "Suggestion",
  "Missing Information",
]);

function mapStage(stageName: string | null, status: string): ProcessingStage {
  if (status === "completed") return "Completed";
  if (status === "failed") return "Error";
  const lower = (stageName ?? "").toLowerCase();
  if (lower.includes("upload")) return "Uploading";
  if (lower.includes("ocr")) return "OCR";
  if (lower.includes("read") || lower.includes("load")) return "Reading";
  if (lower.includes("extract")) return "Extracting";
  if (lower.includes("question")) return "GeneratingQuestions";
  if (lower.includes("analy")) return "Analyzing";
  return status === "running" || status === "queued" ? "Analyzing" : "Idle";
}

export function DiscoveryWorkspace() {
  const params = useParams();
  const projectId =
    typeof params.projectId === "string"
      ? params.projectId
      : undefined;

  const resetDiscovery = useDiscoveryStore((state) => state.resetDiscovery);
  const setProcessingStage = useDiscoveryStore(
    (state) => state.setProcessingStage
  );
  const setProcessingProgress = useDiscoveryStore(
    (state) => state.setProcessingProgress
  );
  const setRequirements = useDiscoveryStore((state) => state.setRequirements);
  const setInsights = useDiscoveryStore((state) => state.setInsights);
  const setClarificationQuestions = useDiscoveryStore(
    (state) => state.setClarificationQuestions
  );

  const previousProjectId = useRef<string | undefined>(undefined);
  const [refreshKey, setRefreshKey] = useState(0);
  const [runningDiscovery, setRunningDiscovery] = useState(false);
  const [hasActiveJobs, setHasActiveJobs] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const syncFromBackend = useCallback(async () => {
    if (!projectId) return;

    try {
      const [jobs, analyses, requirements] = await Promise.all([
        listJobs(projectId),
        listAnalysis(projectId),
        listRequirements(projectId),
      ]);

      const discoveryJobs = jobs.filter(
        (job) =>
          job.job_type === "discovery_synthesis" ||
          job.job_type === "requirement_analysis" ||
          job.job_type === "document_processing"
      );

      const active = discoveryJobs.some(
        (job) => job.status === "queued" || job.status === "running"
      );
      setHasActiveJobs(active);

      if (discoveryJobs.length > 0) {
        const latest = discoveryJobs[0];
        setProcessingStage(mapStage(latest.current_stage, latest.status));
        setProcessingProgress(latest.progress);
        if (latest.status === "failed" && latest.error_message) {
          setError(latest.error_message);
        }
      } else {
        setProcessingStage("Idle");
        setProcessingProgress(0);
      }

      setRequirements(
        requirements.slice(0, 12).map((req) => ({
          id: String(req.id),
          category:
            req.requirement_type.toLowerCase() === "non_functional"
              ? "Non Functional"
              : "Functional",
          title: req.title,
          description: req.description,
          confidence: req.source === "ai" ? 90 : 100,
        }))
      );

      if (analyses.length > 0) {
        const latestAnalysis = analyses[0].result;
        const rawInsights = latestAnalysis.insights ?? [];
        setInsights(
          rawInsights.map((item, idx) => ({
            id: `insight-${idx}`,
            type: VALID_INSIGHT_TYPES.has(item.type as AIInsight["type"])
              ? (item.type as AIInsight["type"])
              : "Suggestion",
            title: item.title,
            description: item.description,
          }))
        );

        const rawQuestions = latestAnalysis.clarification_questions ?? [];
        setClarificationQuestions(
          rawQuestions.map((item, idx) => ({
            id: `question-${idx}`,
            question: item.question,
            answer: item.rationale,
            resolved: false,
          }))
        );
      }
    } catch {
      // Keep existing view if transient fetch fails.
    }
  }, [
    projectId,
    setClarificationQuestions,
    setInsights,
    setProcessingProgress,
    setProcessingStage,
    setRequirements,
  ]);

  useEffect(() => {
    if (
      previousProjectId.current !== undefined &&
      previousProjectId.current !== projectId
    ) {
      resetDiscovery();
    }

    previousProjectId.current = projectId;
    syncFromBackend();
  }, [projectId, resetDiscovery, syncFromBackend]);

  useEffect(() => {
    if (!projectId || !hasActiveJobs) return;
    const timer = setInterval(() => {
      syncFromBackend();
    }, 2500);
    return () => clearInterval(timer);
  }, [projectId, hasActiveJobs, syncFromBackend]);

  const refreshDocuments = () => {
    setRefreshKey((current) => current + 1);
    syncFromBackend();
  };

  const handleRunDiscovery = async () => {
    if (!projectId) return;

    try {
      setRunningDiscovery(true);
      setError(null);
      await runDiscovery(projectId);
      setHasActiveJobs(true);
      await syncFromBackend();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start AI discovery."
      );
    } finally {
      setRunningDiscovery(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-950/70 px-6 py-4">
        <div>
          <h1 className="text-xl font-semibold text-white">
            AI Project Discovery
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Upload reference documents or synthesize insights from your
            project notes.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunDiscovery}
          disabled={runningDiscovery || hasActiveJobs}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-400 disabled:opacity-50"
        >
          {runningDiscovery || hasActiveJobs ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {hasActiveJobs ? "Discovery Running..." : "Run AI Discovery"}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <UploadZone onUploadComplete={refreshDocuments} />

      <VoiceCapturePanel onCaptured={syncFromBackend} />

      <UploadedFiles
        refreshKey={refreshKey}
        onSettled={syncFromBackend}
      />

      <ProcessingStatus />

      <div className="grid gap-6 xl:grid-cols-2">
        <RequirementSummary />
        <AIInsights />
      </div>

      <ClarificationPanel />
    </div>
  );
}
