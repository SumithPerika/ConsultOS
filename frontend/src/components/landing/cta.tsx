import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

export function CTA() {
  return (
    <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] border border-cyan-400/20 bg-gradient-to-br from-indigo-600/20 via-zinc-950 to-cyan-500/10 p-8 shadow-2xl shadow-cyan-500/10 sm:p-12">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-cyan-300">Ready to upgrade?</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Ready to build software projects with AI?
          </h2>
          <p className="mt-4 text-lg text-zinc-300">
            Start transforming client conversations into enterprise-ready documentation today.
          </p>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button size="lg">
            Launch ConsultOS
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button variant="secondary" size="lg">
            View GitHub
          </Button>
        </div>
      </div>
    </section>
  );
}
