import { apiFetch } from "@/lib/api";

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

export async function uploadDocument(
  projectId: string | number,
  file: File,
): Promise<DocumentApiResponse> {
  const formData = new FormData();
  formData.append("file", file);

  return apiFetch<DocumentApiResponse>(
    `/projects/${projectId}/documents`,
    {
      method: "POST",
      body: formData,
    },
  );
}

export async function listDocuments(
  projectId: string | number,
): Promise<DocumentApiResponse[]> {
  return apiFetch<DocumentApiResponse[]>(
    `/projects/${projectId}/documents`,
    { cache: "no-store" },
  );
}

export async function processDocument(
  projectId: string | number,
  documentId: number,
): Promise<DocumentApiResponse> {
  return apiFetch<DocumentApiResponse>(
    `/projects/${projectId}/documents/${documentId}/process`,
    { method: "POST" },
  );
}

export async function deleteDocument(
  projectId: string | number,
  documentId: number,
): Promise<void> {
  return apiFetch<void>(
    `/projects/${projectId}/documents/${documentId}`,
    { method: "DELETE" },
  );
}
