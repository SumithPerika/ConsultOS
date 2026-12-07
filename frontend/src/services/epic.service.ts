import { apiFetch } from "@/lib/api";

export interface EpicApiResponse {
  id: number;
  project_id: number;
  title: string;
  description: string;
  priority: string;
  status: string;
  ai_confidence: number | null;
  source: string;
}

export interface EpicRequirement {
  id: number;
  project_id: number;
  knowledge_source_id: number | null;
  title: string;
  description: string;
  requirement_type: string;
  priority: string;
  status: string;
  source: string;
  created_at: string;
}

export interface GenerateEpicsResponse {
  project_id: number;
  epics_created: number;
  requirements_assigned: number;
  validation: Record<string, unknown>;
  epics: Array<{
    id: number;
    title: string;
    description: string;
    priority: string;
    ai_confidence: number;
  }>;
}

export async function listEpics(
  projectId: string | number,
): Promise<EpicApiResponse[]> {
  return apiFetch<EpicApiResponse[]>(
    `/projects/${projectId}/epics`,
    { cache: "no-store" },
  );
}

export async function getEpic(
  projectId: string | number,
  epicId: string | number,
): Promise<EpicApiResponse> {
  return apiFetch<EpicApiResponse>(
    `/projects/${projectId}/epics/${epicId}`,
    { cache: "no-store" },
  );
}

export async function listEpicRequirements(
  projectId: string | number,
  epicId: string | number,
): Promise<EpicRequirement[]> {
  return apiFetch<EpicRequirement[]>(
    `/projects/${projectId}/epics/${epicId}/requirements`,
    { cache: "no-store" },
  );
}

export async function generateEpics(
  projectId: string | number,
  force = false,
): Promise<GenerateEpicsResponse> {
  return apiFetch<GenerateEpicsResponse>(
    `/projects/${projectId}/epics/generate`,
    {
      method: "POST",
      body: JSON.stringify({ force }),
    },
  );
}
