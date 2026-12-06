"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  FolderKanban,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";

import {
  listProjects,
  ProjectApiResponse,
} from "@/services/project.service";

export default function ProjectsDirectoryPage() {
  const [projects, setProjects] = useState<ProjectApiResponse[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);
        const data = await listProjects();
        if (!cancelled) {
          setProjects(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load projects."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = projects.filter((project) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      project.project_name.toLowerCase().includes(q) ||
      project.client_name.toLowerCase().includes(q) ||
      project.industry.toLowerCase().includes(q)
    );
  });

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-cyan-300 hover:text-cyan-200"
            >
              <Sparkles className="h-3.5 w-3.5" />
              ConsultOS
            </Link>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
              Project Workspaces
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Select a consulting workspace or launch a new project.
            </p>
          </div>

          <Link
            href="/projects/new"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-400"
          >
            <Plus className="h-4 w-4" />
            New Project
          </Link>
        </header>

        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            id="project-filter"
            name="project-filter"
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter by project, client, or industry..."
            className="w-full rounded-2xl border border-white/10 bg-white/[0.03] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-cyan-400/40"
          />
        </div>

        {loading && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-sm text-zinc-400">
            Loading projects...
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-400/20 bg-red-400/10 p-6 text-sm text-red-200">
            {error}
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-12 text-center">
            <FolderKanban className="mx-auto h-10 w-10 text-zinc-600" />
            <h2 className="mt-4 text-lg font-semibold text-white">
              {projects.length === 0
                ? "No projects created yet"
                : "No matching projects"}
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Create your first consulting workspace to start discovery
              and AI deliverable generation.
            </p>
            <Link
              href="/projects/new"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-zinc-950 transition hover:bg-zinc-200"
            >
              <Plus className="h-4 w-4" />
              Create Project
            </Link>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => {
              const enabledDeliverables = Object.values(
                project.outputs ?? {}
              ).filter(Boolean).length;

              return (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}/overview`}
                  className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-cyan-400/40 hover:bg-white/[0.05]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                        Project #{project.id}
                      </span>

                      {project.priority && (
                        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs capitalize text-amber-300">
                          {project.priority}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-4 text-lg font-semibold text-white group-hover:text-cyan-200">
                      {project.project_name}
                    </h2>

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-400">
                      {project.description}
                    </p>
                  </div>

                  <div className="mt-6 space-y-3 border-t border-white/10 pt-4">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-cyan-400" />
                        {project.client_name}
                      </span>
                      <span>•</span>
                      <span>{project.industry}</span>
                      <span>•</span>
                      <span>{enabledDeliverables} deliverables</span>
                    </div>

                    <div className="flex items-center justify-between text-xs font-medium text-cyan-300">
                      <span>Open Workspace</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
