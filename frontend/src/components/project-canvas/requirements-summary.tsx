import { PanelCard } from "@/components/project-canvas/panel-card";
import { requirementsSummary } from "@/data/mock/project-canvas";

export function RequirementsSummary() {
  return (
    <PanelCard title="Requirements Summary" subtitle="Current scope">
      <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4">
        <p className="text-sm leading-7 text-zinc-300">{requirementsSummary.description}</p>
        <ul className="mt-4 space-y-2 text-sm text-zinc-300">
          {requirementsSummary.items.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-cyan-300" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </PanelCard>
  );
}
