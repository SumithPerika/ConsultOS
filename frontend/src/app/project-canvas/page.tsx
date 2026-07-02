import { AgentPanel } from "@/components/project-canvas/agent-panel";
import { ProjectSidebar } from "@/components/project-canvas/sidebar";
import { Workspace } from "@/components/project-canvas/workspace";

export default function ProjectCanvasPage() {
  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-6 text-zinc-100 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[240px_minmax(0,1fr)_300px]">
        <ProjectSidebar />
        <Workspace />
        <AgentPanel />
      </div>
    </main>
  );
}
