"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";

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
  ArrowLeft,
  LogIn,
  LogOut,
} from "lucide-react";

import { useAuthStore } from "@/store/auth";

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

  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthStore((state) => state.hydrated);
  const hydrate = useAuthStore((state) => state.hydrate);
  const clearSession = useAuthStore((state) => state.clearSession);

  useEffect(() => {
    if (!hydrated) {
      hydrate();
    }
  }, [hydrated, hydrate]);

  const projectId =
    typeof params.projectId === "string"
      ? params.projectId
      : null;

  return (
    <aside className="rounded-[2rem] border border-white/10 bg-zinc-950/70 p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.02)] lg:sticky lg:top-6">
      <div className="flex items-center justify-between gap-2">
        <Link href="/projects" className="flex items-center gap-3">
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
        </Link>
      </div>

      <div className="mt-4">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Projects
        </Link>
      </div>

      <nav className="mt-6 space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const href = projectId
            ? `/projects/${projectId}/${item.href}`
            : "/projects";
          const active = pathname === href;

          return (
            <Link
              key={item.label}
              href={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all ${
                active
                  ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                  : "text-zinc-400 hover:bg-white/5 hover:text-white"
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

        <Link
          href={projectId ? `/projects/${projectId}/agents` : "/projects"}
          className="mt-4 inline-flex items-center gap-2 text-sm text-white transition-colors hover:text-cyan-300"
        >
          Open Runtime
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 text-xs">
        {hydrated && user ? (
          <>
            <div className="min-w-0">
              <p className="truncate font-medium text-zinc-200">
                {user.full_name}
              </p>
              <p className="truncate text-[11px] text-zinc-500">
                {user.email}
              </p>
            </div>
            <button
              type="button"
              onClick={clearSession}
              className="ml-2 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-zinc-400 transition hover:bg-white/5 hover:text-white"
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <Link
            href="/login"
            className="inline-flex w-full items-center justify-between text-zinc-300 transition hover:text-white"
          >
            <span>Sign in to save ownership</span>
            <LogIn className="h-3.5 w-3.5 text-cyan-300" />
          </Link>
        )}
      </div>
    </aside>
  );
}
