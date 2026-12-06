import { apiFetch } from "@/lib/api";
import { ProjectFormData } from "@/components/project/types";

export interface ProjectOutputs {
  brd: boolean;
  prd: boolean;
  srs: boolean;
  architecture: boolean;
  userStories: boolean;
  uiFlows: boolean;
  testCases: boolean;
}

export interface ProjectApiResponse {
  id: number;

  project_name: string;
  client_name: string;
  industry: string;
  description: string;

  discovery_method:
    | "upload"
    | "voice"
    | "manual"
    | "documents"
    | null;

  discovery_notes: string | null;

  documents_required: string[];

  timeline: string | null;

  team_size: number | null;

  priority:
    | "low"
    | "medium"
    | "high"
    | "critical"
    | null;

  outputs: ProjectOutputs;
}

export interface ProjectUpdatePayload {
  project_name?: string;
  client_name?: string;
  industry?: string;
  description?: string;
  discovery_method?:
    | "upload"
    | "voice"
    | "manual"
    | "documents"
    | null;
  discovery_notes?: string | null;
  documents_required?: string[];
  timeline?: string | null;
  team_size?: number | null;
  priority?: "low" | "medium" | "high" | "critical" | null;
  outputs?: ProjectOutputs;
}

export async function createProject(
  project: ProjectFormData
): Promise<ProjectApiResponse> {
  return apiFetch<ProjectApiResponse>("/projects", {
    method: "POST",

    body: JSON.stringify({
      project_name: project.projectName,
      client_name: project.clientName,
      industry: project.industry,
      description: project.description,

      discovery_method: project.discoveryMethod,
      discovery_notes: project.discoveryNotes,

      documents_required: project.documentsRequired,

      timeline: project.timeline,
      team_size: project.teamSize,
      priority: project.priority,

      outputs: project.outputs,
    }),
  });
}

export async function listProjects(): Promise<
  ProjectApiResponse[]
> {
  return apiFetch<ProjectApiResponse[]>("/projects", {
    cache: "no-store",
  });
}

export async function getProject(
  projectId: string | number
): Promise<ProjectApiResponse> {
  return apiFetch<ProjectApiResponse>(
    `/projects/${projectId}`,
    { cache: "no-store" }
  );
}

export async function updateProject(
  projectId: string | number,
  updates: ProjectUpdatePayload
): Promise<ProjectApiResponse> {
  return apiFetch<ProjectApiResponse>(`/projects/${projectId}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export async function deleteProject(
  projectId: string | number
): Promise<void> {
  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ??
    "http://127.0.0.1:8000/api/v1";

  const response = await fetch(`${API_BASE_URL}/projects/${projectId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(`Failed to delete project (${response.status})`);
  }
}
