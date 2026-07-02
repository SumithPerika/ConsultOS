import { ReactNode } from "react";

import { cn } from "@/lib/utils";

type PanelCardProps = {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function PanelCard({
  title,
  subtitle,
  action,
  children,
  className,
}: PanelCardProps) {
  return (
    <section className={cn("rounded-3xl border border-white/10 bg-zinc-950/70 p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]", className)}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-[0.2em] text-white uppercase">
            {title}
          </h3>
          {subtitle ? <p className="mt-1 text-sm text-zinc-500">{subtitle}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}
