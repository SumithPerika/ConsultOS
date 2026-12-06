"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, FileText, XCircle } from "lucide-react";

import { PanelCard } from "@/components/workspace/PanelCard";
import {
  listRequirements,
  RequirementApiResponse,
} from "@/services/requirement.service";

function getPriorityClass(priority: string) {
  switch (priority.toLowerCase()) {
    case "high":
      return "border-orange-500/20 bg-orange-500/10 text-orange-300";
    case "critical":
      return "border-red-500/20 bg-red-500/10 text-red-300";
    case "low":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-300";
    default:
      return "border-yellow-500/20 bg-yellow-500/10 text-yellow-300";
  }
}

export function RequirementsSummary() {
  const params = useParams();
  const projectId = params.projectId as string;

  const [requirements, setRequirements] = useState<
    RequirementApiResponse[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadRequirements() {
      try {
        setLoading(true);
        setError(null);

        const data = await listRequirements(projectId);
        setRequirements(data);
      } catch (err) {
        console.error(err);
        setError("Unable to load requirements.");
      } finally {
        setLoading(false);
      }
    }

    if (projectId) {
      loadRequirements();
    }
  }, [projectId]);

  return (
    <PanelCard
      title="Requirements Summary"
      subtitle="Project knowledge"
    >
      {loading ? (
        <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">
          <p className="text-sm text-zinc-400">
            Loading requirements...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-center">
          <XCircle className="mx-auto h-9 w-9 text-red-400" />

          <p className="mt-3 text-sm text-red-300">
            {error}
          </p>
        </div>
      ) : requirements.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">
          <FileText className="mx-auto h-9 w-9 text-zinc-600" />

          <p className="mt-3 text-sm text-zinc-400">
            No requirements have been added yet.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {requirements.slice(0, 5).map((requirement) => (
            <div
              key={requirement.id}
              className="rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white">
                      {requirement.title}
                    </p>

                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-400">
                      {requirement.description}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide ${getPriorityClass(
                    requirement.priority,
                  )}`}
                >
                  {requirement.priority}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 text-[10px] uppercase tracking-wide text-zinc-500">
                <span>{requirement.requirement_type}</span>
                <span>•</span>
                <span>{requirement.status}</span>
                <span>•</span>
                <span>{requirement.source}</span>
              </div>
            </div>
          ))}

          {requirements.length > 5 && (
            <p className="pt-1 text-xs text-zinc-500">
              Showing 5 of {requirements.length} requirements.
            </p>
          )}
        </div>
      )}
    </PanelCard>
  );
}