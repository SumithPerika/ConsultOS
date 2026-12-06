"use client";

import { useState } from "react";

import {
  deleteDocument,
  listDocuments,
  uploadDocument,
  DocumentApiResponse,
} from "@/services/document.service";

export function useDiscovery(projectId: string) {
  const [loading, setLoading] = useState(false);

  async function upload(file: File) {
    setLoading(true);

    try {
      return await uploadDocument(projectId, file);
    } finally {
      setLoading(false);
    }
  }

  async function getDocuments(): Promise<DocumentApiResponse[]> {
    return listDocuments(projectId);
  }

  async function remove(documentId: number) {
    return deleteDocument(projectId, documentId);
  }

  return {
    loading,
    upload,
    getDocuments,
    remove,
  };
}