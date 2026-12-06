import { apiFetch } from "@/lib/api";

export interface DeliverableApiResponse {
  id: number;
  project_id: number;
  deliverable_key: string;
  title: string;
  enabled: boolean;
  status: string;
  progress: number;
  assigned_agent: string;
  content_markdown: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface JobApiResponse {
  id: number;
  project_id: number;
  job_type: string;
  status: string;
  progress: number;
  current_stage: string | null;
  result: string | null;
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface ActivityLogApiResponse {
  id: number;
  project_id: number;
  title: string;
  description: string;
  category: string;
  status: string;
  created_at: string;
}

export interface DiscoveryAnalysisInsight {
  type: "Risk" | "Warning" | "Suggestion" | "Missing Information" | string;
  title: string;
  description: string;
}

export interface DiscoveryClarificationQuestion {
  question: string;
  rationale?: string;
}

export interface AnalysisResultApiResponse {
  id: number;
  project_id: number;
  knowledge_source_id: number | null;
  analysis_type: string;
  status: string;
  result: {
    project_summary?: string;
    insights?: DiscoveryAnalysisInsight[];
    clarification_questions?: DiscoveryClarificationQuestion[];
    requirements_added?: number;
  };
  created_at: string;
}

export async function listDeliverables(
  projectId: string | number
): Promise<DeliverableApiResponse[]> {
  return apiFetch<DeliverableApiResponse[]>(
    `/projects/${projectId}/deliverables`,
    { cache: "no-store" }
  );
}

export async function generateDeliverable(
  projectId: string | number,
  deliverableKey: string
): Promise<DeliverableApiResponse> {
  return apiFetch<DeliverableApiResponse>(
    `/projects/${projectId}/deliverables/${deliverableKey}/generate`,
    { method: "POST" }
  );
}

export async function generateAllDeliverables(
  projectId: string | number
): Promise<DeliverableApiResponse[]> {
  return apiFetch<DeliverableApiResponse[]>(
    `/projects/${projectId}/deliverables/generate-all`,
    { method: "POST" }
  );
}

export async function listJobs(
  projectId: string | number
): Promise<JobApiResponse[]> {
  return apiFetch<JobApiResponse[]>(
    `/projects/${projectId}/jobs`,
    { cache: "no-store" }
  );
}

export async function listActivity(
  projectId: string | number
): Promise<ActivityLogApiResponse[]> {
  return apiFetch<ActivityLogApiResponse[]>(
    `/projects/${projectId}/activity`,
    { cache: "no-store" }
  );
}

export async function runDiscovery(
  projectId: string | number
): Promise<JobApiResponse> {
  return apiFetch<JobApiResponse>(
    `/projects/${projectId}/discovery/run`,
    { method: "POST" }
  );
}

export async function listAnalysis(
  projectId: string | number
): Promise<AnalysisResultApiResponse[]> {
  return apiFetch<AnalysisResultApiResponse[]>(
    `/projects/${projectId}/analysis`,
    { cache: "no-store" }
  );
}

export async function submitVoiceDiscovery(
  projectId: string | number,
  options: {
    transcript?: string;
    audio?: File | null;
    runAnalysis?: boolean;
  }
): Promise<{
  transcript: string;
  discovery_notes: string;
  job: JobApiResponse | null;
}> {
  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1";

  const formData = new FormData();
  if (options.transcript) {
    formData.append("transcript", options.transcript);
  }
  if (options.audio) {
    formData.append("audio", options.audio);
  }
  formData.append("run_analysis", String(options.runAnalysis ?? true));

  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/discovery/voice`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    let message = `Voice discovery failed (${response.status})`;
    try {
      const body = await response.json();
      if (typeof body.detail === "string") {
        message = body.detail;
      }
    } catch {
      // Keep default message.
    }
    throw new Error(message);
  }

  return response.json();
}
