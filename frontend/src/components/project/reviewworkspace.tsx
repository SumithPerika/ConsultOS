"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Rocket,
  ShieldCheck,
} from "lucide-react";

import { StepComponentProps } from "@/components/project/types";
import { createProject } from "@/services/project.service";
import { useWorkspaceStore } from "@/store/workspace";

export default function ReviewWorkspace({
  formData,
  onBack,
}: Omit<StepComponentProps, "updateFormData" | "onNext">) {
  const router = useRouter();

  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initializeWorkspace = useWorkspaceStore(
    (state) => state.initializeWorkspace
  );

  const selectedOutputs = Object.entries(formData.outputs)
    .filter(([, enabled]) => enabled)
    .map(([key]) => key.toUpperCase());

  const handleCreateProject = async () => {
    try {
      setIsPending(true);
      setError(null);

      /*
       * The backend is the authoritative source for the project.
       *
       * createProject() now persists:
       * - core project information
       * - discovery configuration
       * - delivery configuration
       * - selected outputs
       *
       * The returned project ID determines which workspace
       * the user is routed into.
       */
      const createdProject = await createProject(formData);

      /*
       * WorkspaceStore remains responsible only for temporary
       * runtime/UI state such as deliverable progress.
       *
       * Persistent project configuration comes from the backend.
       */
      initializeWorkspace(createdProject.outputs, createdProject.id);

      /*
       * Route into the persisted project workspace.
       */
      router.push(
        `/projects/${createdProject.id}/overview`
      );
    } catch (err) {
      console.error("Project creation failed:", err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "Unable to create project. Please make sure the backend is running."
        );
      }
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-100">
          Final Verification
        </h2>

        <p className="text-xs text-zinc-400">
          Confirm parameters prior to executing workspace agent allocation.
        </p>
      </div>

      <div className="space-y-4 divide-y divide-zinc-900 rounded-xl border border-zinc-800/60 bg-gradient-to-b from-zinc-900/40 to-zinc-900/10 p-5">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
              Project Identity
            </span>

            <span className="font-medium text-zinc-200">
              {formData.projectName || "Unnamed Instance"}
            </span>
          </div>

          <div>
            <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
              Client Entity
            </span>

            <span className="font-medium text-zinc-200">
              {formData.clientName || "N/A"}
            </span>
          </div>

          <div>
            <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
              Compute Urgency
            </span>

            <span className="font-mono text-[11px] font-medium uppercase tracking-wide text-amber-400">
              {formData.priority}
            </span>
          </div>

          <div>
            <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
              Timeline Scope
            </span>

            <span className="font-medium text-zinc-200">
              {formData.timeline}
            </span>
          </div>

          <div>
            <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
              Team Size
            </span>

            <span className="font-medium text-zinc-200">
              {formData.teamSize}
            </span>
          </div>

          <div>
            <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
              Discovery Mode
            </span>

            <span className="font-medium capitalize text-zinc-200">
              {formData.discoveryMethod}
            </span>
          </div>
        </div>

        <div className="pt-3">
          <span className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
            Target Synthesis Payload
          </span>

          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {selectedOutputs.length > 0 ? (
              selectedOutputs.map((output) => (
                <span
                  key={output}
                  className="rounded border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 font-mono text-[10px] text-indigo-400"
                >
                  {output}
                </span>
              ))
            ) : (
              <span className="text-[11px] italic text-zinc-500">
                No targets selected (System Default Mode)
              </span>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
          {error}
        </div>
      )}

      <div className="flex items-center gap-3 rounded-xl border border-zinc-900 bg-zinc-950 p-3.5">
        <ShieldCheck
          className="shrink-0 text-emerald-500"
          size={18}
        />

        <p className="text-[11px] leading-normal text-zinc-400">
          Allocating this node spins up multiple AI workflows to analyze your
          discovery inputs, generate project documentation, and prepare the
          workspace for collaborative execution.
        </p>
      </div>

      <div className="flex justify-between border-t border-zinc-900 pt-4">
        <button
          type="button"
          onClick={onBack}
          disabled={isPending}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-200 disabled:opacity-40"
        >
          <ArrowLeft size={14} />
          Back
        </button>

        <button
          type="button"
          onClick={handleCreateProject}
          disabled={isPending}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-5 py-2.5 text-xs font-medium text-white shadow-lg shadow-indigo-500/10 transition-colors hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? (
            "Creating Project..."
          ) : (
            <>
              Provision Project Workspace
              <Rocket size={14} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}