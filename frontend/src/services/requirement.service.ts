const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "http://127.0.0.1:8000/api/v1";

export interface RequirementApiResponse {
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

export interface CreateRequirementPayload {
  title: string;
  description: string;
  requirement_type?: string;
  priority?: string;
  knowledge_source_id?: number | null;
  source?: string;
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

export async function createRequirement(
  projectId: string | number,
  payload: CreateRequirementPayload,
): Promise<RequirementApiResponse> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/requirements`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requirement_type: "functional",
        priority: "medium",
        knowledge_source_id: null,
        source: "manual",
        ...payload,
      }),
    },
  );

  if (!response.ok) {
    await parseError(response);
  }

  return response.json();
}

export async function listRequirements(
  projectId: string | number,
): Promise<RequirementApiResponse[]> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/requirements`,
  );

  if (!response.ok) {
    await parseError(response);
  }

  return response.json();
}

export async function getRequirement(
  projectId: string | number,
  requirementId: string | number,
): Promise<RequirementApiResponse> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/requirements/${requirementId}`,
  );

  if (!response.ok) {
    await parseError(response);
  }

  return response.json();
}