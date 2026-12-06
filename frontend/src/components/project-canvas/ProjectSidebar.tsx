"use client";

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  Search,
  ClipboardList,
  FileText,
  Bot,
  Activity,
  Settings,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

const navigation = [
  {
    label: "Overview",
    href: "overview",
    icon: LayoutDashboard,
  },
  {
    label: "Discovery",
    href: "discovery",
    icon: Search,
  },
  {
    label: "Requirements",
    href: "requirements",
    icon: ClipboardList,
  },
  {
    label: "Documents",
    href: "documents",
    icon: FileText,
  },
  {
    label: "AI Agents",
    href: "agents",
    icon: Bot,
  },
  {
    label: "Activity",
    href: "activity",
    icon: Activity,
  },
  {
    label: "Settings",
    href: "settings",
    icon: Settings,
  },
];

export function ProjectSidebar() {
  const pathname = usePathname();
  const params = useParams();

  const [projectId, setProjectId] = useState<string | null>(null);

  useEffect(() => {
    const routeProjectId =
      typeof params.projectId === "string"
        ? params.projectId
        : undefined;

    const queryProjectId =
      new URLSearchParams(window.location.search).get("projectId") ??
      undefined;

    setProjectId(routeProjectId ?? queryProjectId ?? null);
  }, [params]);

  return (
    <aside className="rounded-[2rem] border border-white/10 bg-zinc-950/70 p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.02)] lg:sticky lg:top-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400">
          <Sparkles className="h-5 w-5 text-white" />
        </div>

        <div>
          <p className="text-sm font-semibold text-white">
            ConsultOS
          </p>

          <p className="text-xs text-zinc-500">
            AI Consulting Workspace
          </p>
        </div>
      </div>

      <nav className="mt-8 space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;

          const href = projectId
            ? `/projects/${projectId}/${item.href}`
            : "#";

          const active =
            projectId !== null &&
            pathname === `/projects/${projectId}/${item.href}`;

          return (
            <Link
              key={item.label}
              href={href}
              aria-disabled={!projectId}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all ${
                active
                  ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                  : projectId
                    ? "text-zinc-400 hover:bg-white/5 hover:text-white"
                    : "cursor-not-allowed text-zinc-600"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4">
        <p className="text-sm font-semibold text-cyan-200">
          Workspace Status
        </p>

        <p className="mt-2 text-sm text-zinc-300">
          Your AI consulting workspace is active and ready for document generation.
        </p>

        <button
          type="button"
          className="mt-4 inline-flex items-center gap-2 text-sm text-white transition-colors hover:text-cyan-300"
        >
          Open Runtime
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
