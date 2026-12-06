const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "http://127.0.0.1:8000/api/v1";

export interface DocumentApiResponse {
  id: number;
  project_id: number;
  file_name: string;
  file_path: string;
  content_type: string;
  size: number;
  status: string;
  processing_stage: string;
  progress: number;
  error_message: string | null;
}

async function parseError(response: Response): Promise<never> {
  let message = `Request failed (${response.status})`;

  try {
    const body = await response.json();

    if (typeof body.detail === "string") {
      message = body.detail;
    }
  } catch {
    // keep fallback message
  }

  throw new Error(message);
}

export async function uploadDocument(
  projectId: string | number,
  file: File,
): Promise<DocumentApiResponse> {
  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/documents`,
    {
      method: "POST",
      body: formData,
    },
  );

  if (!response.ok) {
    await parseError(response);
  }

  return response.json();
}

export async function listDocuments(
  projectId: string | number,
): Promise<DocumentApiResponse[]> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/documents`,
  );

  if (!response.ok) {
    await parseError(response);
  }

  return response.json();
}

export async function processDocument(
  projectId: string | number,
  documentId: number,
): Promise<DocumentApiResponse> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/documents/${documentId}/process`,
    {
      method: "POST",
    },
  );

  if (!response.ok) {
    await parseError(response);
  }

  return response.json();
}

export async function deleteDocument(
  projectId: string | number,
  documentId: number,
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/documents/${documentId}`,
    {
      method: "DELETE",
    },
  );

  if (!response.ok) {
    await parseError(response);
  }
}