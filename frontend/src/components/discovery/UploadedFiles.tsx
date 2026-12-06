"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  FileText,
  Trash2,
  XCircle,
} from "lucide-react";
import { useParams } from "next/navigation";

import {
  deleteDocument,
  DocumentApiResponse,
  listDocuments,
} from "@/services/document.service";

interface UploadedFilesProps {
  refreshKey: number;
  onSettled?: () => void;
}

function getStatusColor(status: string) {
  if (status === "completed") return "text-emerald-400";
  if (status === "failed") return "text-red-400";
  if (status === "processing") return "text-cyan-300";
  return "text-zinc-400";
}

export function UploadedFiles({
  refreshKey,
  onSettled,
}: UploadedFilesProps) {
  const params = useParams();
  const projectId = params.projectId as string;

  const [files, setFiles] = useState<DocumentApiResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const hadPendingRef = useRef(false);

  const loadDocuments = useCallback(
    async (silent = false) => {
      try {
        if (!silent) {
          setLoading(true);
        }
        setError(null);

        const data = await listDocuments(projectId);
        setFiles(data);

        const hasPending = data.some(
          (doc) => doc.status === "uploaded" || doc.status === "processing"
        );
        if (hadPendingRef.current && !hasPending && onSettled) {
          onSettled();
        }
        hadPendingRef.current = hasPending;
      } catch (err) {
        console.error(err);
        setError("Unable to load uploaded documents.");
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [projectId, onSettled]
  );

  useEffect(() => {
    if (projectId) {
      loadDocuments();
    }
  }, [projectId, refreshKey, loadDocuments]);

  const hasPendingFiles = files.some(
    (doc) => doc.status === "uploaded" || doc.status === "processing"
  );

  useEffect(() => {
    if (!projectId || !hasPendingFiles) return;
    const timer = setInterval(() => {
      loadDocuments(true);
    }, 2500);
    return () => clearInterval(timer);
  }, [projectId, hasPendingFiles, loadDocuments]);

  const handleDelete = async (documentId: number, fileName: string) => {
    const confirmed = window.confirm(
      `Delete "${fileName}" from this project?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(documentId);
      await deleteDocument(projectId, documentId);
      await loadDocuments();
      if (onSettled) {
        onSettled();
      }
    } catch (err) {
      console.error(err);
      setError("Unable to delete document.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="rounded-[2rem] border border-white/10 bg-zinc-950/70 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">
          Uploaded Documents
        </h3>

        <span className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
          {files.length} File{files.length !== 1 ? "s" : ""}
        </span>
      </div>

      {loading ? (
        <div className="mt-6 rounded-2xl border border-dashed border-white/10 p-8 text-center">
          <p className="text-sm text-zinc-400">
            Loading uploaded documents...
          </p>
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-8 text-center">
          <XCircle className="mx-auto h-10 w-10 text-red-400" />

          <p className="mt-4 text-sm text-red-300">
            {error}
          </p>
        </div>
      ) : files.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-white/10 p-8 text-center">
          <FileText className="mx-auto h-10 w-10 text-zinc-600" />

          <p className="mt-4 text-sm text-zinc-400">
            No documents uploaded yet.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {files.map((file) => (
            <div
              key={file.id}
              className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-cyan-400" />

                  <div>
                    <p className="text-sm font-medium text-white">
                      {file.file_name}
                    </p>

                    <p className="text-xs text-zinc-500">
                      {(file.size / 1024).toFixed(1)} KB · {file.content_type}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />

                  <button
                    type="button"
                    onClick={() => handleDelete(file.id, file.file_name)}
                    disabled={deletingId === file.id}
                    className="rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
                    title="Delete document"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className={getStatusColor(file.status)}>
                    {file.processing_stage}
                  </span>

                  <span className="text-cyan-300">
                    {file.progress}%
                  </span>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-cyan-400 transition-all duration-500"
                    style={{ width: `${file.progress}%` }}
                  />
                </div>

                {file.error_message && (
                  <p className="mt-2 text-xs text-red-300">
                    {file.error_message}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
