import { apiFetch } from "@/lib/api";

export interface AgentApiResponse {
  id: string;
  name: string;
  role: string;
  detail: string;
  status: "Idle" | "Queued" | "Running" | "Completed" | "Failed" | string;
  deliverables_completed: number;
  deliverables_total: number;
  active_job_stage: string | null;
}

export async function listAgents(
  projectId: string | number
): Promise<AgentApiResponse[]> {
  return apiFetch<AgentApiResponse[]>(
    `/projects/${projectId}/agents`,
    { cache: "no-store" }
  );
}

export async function runAgents(
  projectId: string | number
): Promise<AgentApiResponse[]> {
  return apiFetch<AgentApiResponse[]>(
    `/projects/${projectId}/agents/run`,
    { method: "POST" }
  );
}
