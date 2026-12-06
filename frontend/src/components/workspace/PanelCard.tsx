import { ReactNode } from "react";

interface PanelCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function PanelCard({
  title,
  subtitle,
  children,
}: PanelCardProps) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-zinc-950/70 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white">
          {title}
        </h3>

        {subtitle && (
          <p className="mt-1 text-sm text-zinc-400">
            {subtitle}
          </p>
        )}
      </div>

      {children}
    </section>
  );
}