import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { projectHeader } from "@/data/mock/project-canvas";

export function ProjectHeader() {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-zinc-950/70 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-sm text-cyan-300">
            <Sparkles className="h-4 w-4" />
            <span>ConsultOS project workspace</span>
          </div>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {projectHeader.title}
          </h2>
          <p className="mt-2 text-sm text-zinc-400">{projectHeader.subtitle}</p>
          <p className="mt-4 text-sm leading-7 text-zinc-300">{projectHeader.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-sm text-emerald-300">
            {projectHeader.status}
          </div>
          <Button size="sm">Share brief</Button>
        </div>
      </div>
    </section>
  );
}
