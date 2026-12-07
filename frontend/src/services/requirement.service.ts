import { apiFetch } from "@/lib/api";

export interface RequirementApiResponse {
  id: number;
  project_id: number;
  knowledge_source_id: number | null;
  epic_id: number | null;
  title: string;
  description: string;
  requirement_type: string;
  priority: string;
  status: string;
  source: string;
  created_at: string;
}

export interface CreateRequirementPayload {
  title: string;
  description: string;
  requirement_type?: string;
  priority?: string;
  knowledge_source_id?: number | null;
  source?: string;
}

export interface UpdateRequirementPayload {
  title?: string;
  description?: string;
  requirement_type?: string;
  priority?: string;
  status?: string;
  epic_id?: number | null;
}

export async function createRequirement(
  projectId: string | number,
  payload: CreateRequirementPayload,
): Promise<RequirementApiResponse> {
  return apiFetch<RequirementApiResponse>(
    `/projects/${projectId}/requirements`,
    {
      method: "POST",
      body: JSON.stringify({
        requirement_type: "functional",
        priority: "medium",
        knowledge_source_id: null,
        source: "manual",
        ...payload,
      }),
    },
  );
}

export async function listRequirements(
  projectId: string | number,
): Promise<RequirementApiResponse[]> {
  return apiFetch<RequirementApiResponse[]>(
    `/projects/${projectId}/requirements`,
    { cache: "no-store" },
  );
}

export async function getRequirement(
  projectId: string | number,
  requirementId: string | number,
): Promise<RequirementApiResponse> {
  return apiFetch<RequirementApiResponse>(
    `/projects/${projectId}/requirements/${requirementId}`,
    { cache: "no-store" },
  );
}

export async function updateRequirement(
  projectId: string | number,
  requirementId: number,
  updates: UpdateRequirementPayload,
): Promise<RequirementApiResponse> {
  return apiFetch<RequirementApiResponse>(
    `/projects/${projectId}/requirements/${requirementId}`,
    {
      method: "PATCH",
      body: JSON.stringify(updates),
    },
  );
}

export async function deleteRequirement(
  projectId: string | number,
  requirementId: number,
): Promise<void> {
  return apiFetch<void>(
    `/projects/${projectId}/requirements/${requirementId}`,
    { method: "DELETE" },
  );
}
