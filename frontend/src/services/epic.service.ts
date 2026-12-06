const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "http://127.0.0.1:8000/api/v1";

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

async function parseError(response: Response): Promise<never> {
  let message = `Request failed (${response.status})`;

  try {
    const body = await response.json();

    if (typeof body.detail === "string") {
      message = body.detail;
    }
  } catch {
    // Keep fallback message.
  }

  throw new Error(message);
}

export async function listEpics(
  projectId: string | number,
): Promise<EpicApiResponse[]> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/epics`,
    {
      method: "GET",
      cache: "no-store",
    },
  );

  if (!response.ok) {
    await parseError(response);
  }

  return response.json();
}

export async function getEpic(
  projectId: string | number,
  epicId: string | number,
): Promise<EpicApiResponse> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/epics/${epicId}`,
    {
      method: "GET",
      cache: "no-store",
    },
  );

  if (!response.ok) {
    await parseError(response);
  }

  return response.json();
}

export async function listEpicRequirements(
  projectId: string | number,
  epicId: string | number,
): Promise<EpicRequirement[]> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/epics/${epicId}/requirements`,
    {
      method: "GET",
      cache: "no-store",
    },
  );

  if (!response.ok) {
    await parseError(response);
  }

  return response.json();
}

export async function generateEpics(
  projectId: string | number,
  force = false,
): Promise<GenerateEpicsResponse> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/epics/generate`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ force }),
    },
  );

  if (!response.ok) {
    await parseError(response);
  }

  return response.json();
}
