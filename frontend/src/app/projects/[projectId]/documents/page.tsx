"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  FileText,
  FolderOpen,
  Upload,
} from "lucide-react";

import {
  DocumentApiResponse,
  listDocuments,
} from "@/services/document.service";

export default function DocumentsPage() {
  const params = useParams();
  const projectId =
    typeof params.projectId === "string" ? params.projectId : "";

  const [documents, setDocuments] = useState<DocumentApiResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadDocuments() {
      if (!projectId) {
        if (!cancelled) {
          setDocuments([]);
          setLoading(false);
        }
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const data = await listDocuments(projectId);

        if (!cancelled) {
          setDocuments(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load documents."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDocuments();

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const completedCount = documents.filter(
    (doc) => doc.status === "completed"
  ).length;

  const discoveryHref = projectId
    ? `/projects/${projectId}/discovery`
    : "/projects";

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-8 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Documents</h1>

            <p className="mt-2 text-sm text-zinc-400">
              Manage project documents, reference material, and
              knowledge sources.
            </p>
          </div>

          <Link
            href={discoveryHref}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-zinc-950 transition hover:bg-zinc-200"
          >
            <Upload className="h-4 w-4" />
            Upload document
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
              <FileText className="h-5 w-5" />
            </div>

            <p className="mt-4 text-2xl font-semibold text-white">
              {loading ? "—" : documents.length}
            </p>

            <p className="mt-1 text-sm text-zinc-400">
              Project documents
            </p>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300">
              <FolderOpen className="h-5 w-5" />
            </div>

            <p className="mt-4 text-2xl font-semibold text-white">
              {loading ? "—" : completedCount}
            </p>

            <p className="mt-1 text-sm text-zinc-400">
              Processed documents
            </p>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
              <FileText className="h-5 w-5" />
            </div>

            <p className="mt-4 text-2xl font-semibold text-white">
              {error ? "Unavailable" : "Ready"}
            </p>

            <p className="mt-1 text-sm text-zinc-400">
              AI processing status
            </p>
          </section>
        </div>

        {loading && (
          <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-sm text-zinc-400">
            Loading project documents...
          </section>
        )}

        {!loading && error && (
          <section className="mt-6 rounded-2xl border border-red-400/20 bg-red-400/5 p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 text-red-300" />
              <div>
                <h2 className="text-sm font-semibold text-red-200">
                  Unable to load documents
                </h2>
                <p className="mt-1 text-sm text-red-200/70">
                  {error}
                </p>
              </div>
            </div>
          </section>
        )}

        {!loading && !error && documents.length === 0 && (
          <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-8">
            <div className="mx-auto flex max-w-lg flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-zinc-400">
                <FolderOpen className="h-7 w-7" />
              </div>

              <h2 className="mt-5 text-lg font-semibold text-white">
                No documents yet
              </h2>

              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Upload project documents, business requirements,
                process notes, specifications, or other source
                material to build the project&apos;s knowledge base.
              </p>

              <Link
                href={discoveryHref}
                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
              >
                <Upload className="h-4 w-4" />
                Add your first document
              </Link>
            </div>
          </section>
        )}

        {!loading && !error && documents.length > 0 && (
          <section className="mt-6 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.03]">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-cyan-400" />
                  <div>
                    <p className="text-sm font-medium text-white">
                      {doc.file_name}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {(doc.size / 1024).toFixed(1)} KB · {doc.content_type}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <span className="rounded-full border border-white/10 px-3 py-1 text-zinc-300">
                    {doc.processing_stage}
                  </span>
                  <span className="text-cyan-300">{doc.progress}%</span>
                </div>
              </div>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}