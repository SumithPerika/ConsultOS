import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";

import { sidebarItems } from "@/data/mock/project-canvas";

export function ProjectSidebar() {
  return (
    <aside className="rounded-[2rem] border border-white/10 bg-zinc-950/70 p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.02)] lg:sticky lg:top-24">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Project Canvas</p>
          <p className="text-xs text-zinc-500">ConsultOS workspace</p>
        </div>
      </div>

      <nav className="mt-8 space-y-1.5">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href="#"
              className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition ${
                item.active
                  ? "bg-white/10 text-white"
                  : "text-zinc-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4">
        <p className="text-sm font-semibold text-cyan-200">Next delivery</p>
        <p className="mt-2 text-sm text-zinc-300">Finalize the solution design package for the ConsultOS platform rollout.</p>
        <Link href="#" className="mt-4 inline-flex items-center gap-2 text-sm text-white">
          Open brief
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </aside>
  );
}
