"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";

import {
  getProject,
  ProjectApiResponse,
} from "@/services/project.service";

export function useProject() {
  const params = useParams();
  const searchParams = useSearchParams();

  const routeProjectId =
    typeof params.projectId === "string"
      ? params.projectId
      : undefined;

  const queryProjectId = searchParams.get("projectId");

  const projectId = routeProjectId ?? queryProjectId;

  const [project, setProject] =
    useState<ProjectApiResponse | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadProject() {
      if (!projectId) {
        if (!cancelled) {
          setProject(null);
          setError("No project selected.");
          setLoading(false);
        }

        return;
      }

      try {
        setLoading(true);
        setError(null);

        const data = await getProject(projectId);

        if (!cancelled) {
          setProject(data);
        }
      } catch (err) {
        console.error("Failed to load project:", err);

        if (!cancelled) {
          setProject(null);
          setError("Unable to load project.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProject();

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const activeProject =
    project && projectId && String(project.id) === String(projectId)
      ? project
      : null;

  const isLoading =
    loading || (Boolean(projectId) && !error && activeProject === null);

  return {
    project: activeProject,
    loading: isLoading,
    error,
  };
}
