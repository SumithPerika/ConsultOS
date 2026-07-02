import { PanelCard } from "@/components/project-canvas/panel-card";
import { healthMetrics } from "@/data/mock/project-canvas";

export function ProjectHealth() {
  return (
    <PanelCard title="Project Health" subtitle="Operational pulse">
      <div className="grid gap-4 sm:grid-cols-3">
        {healthMetrics.map((metric) => (
          <div key={metric.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm text-zinc-400">{metric.label}</p>
            <p className={`mt-2 text-2xl font-semibold ${metric.tone}`}>{metric.value}</p>
          </div>
        ))}
      </div>
    </PanelCard>
  );
}
