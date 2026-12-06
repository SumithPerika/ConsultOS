"use client";

import { motion } from "framer-motion";
import { ArrowRight, Play, ShieldCheck, Sparkles, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import Link from "next/link";

const highlights = [
  { title: "Discovery to delivery", detail: "Turn rough client ideas into execution-ready plans." },
  { title: "Enterprise clarity", detail: "Align stakeholders with architecture, workflows, and documentation." },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.3),_transparent_40%),radial-gradient(circle_at_top_right,_rgba(6,182,212,0.25),_transparent_35%)]">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-sm text-cyan-200">
            <Sparkles className="h-4 w-4" />
            AI Operating System for Software Consulting
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Turn client ideas into implementation-ready software projects.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-400 sm:text-xl">
            ConsultOS empowers Business Analysts, Product Managers, Consultants, and AI Teams to transform discovery calls into enterprise-ready documentation, architecture, workflows, and project plans.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/projects/new">
                <Button size="lg">
                    Start Your First Project
                    <ArrowRight className="h-4 w-4" />
                </Button>
            </Link>
            <Link href="/projects">
              <Button variant="secondary" size="lg">
                <Play className="h-4 w-4" />
                Explore Platform
              </Button>
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {highlights.map((item) => (
              <div key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-400/20 text-cyan-200">
                  {item.title.includes("AI") ? <Zap className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
                </div>
                <h2 className="font-semibold text-white">{item.title}</h2>
                <p className="mt-1 text-sm text-zinc-400">{item.detail}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative"
        >
          <div className="absolute inset-0 -translate-y-6 rounded-[2rem] bg-gradient-to-br from-indigo-500/30 to-cyan-400/20 blur-3xl" />
          <div className="relative rounded-[2rem] border border-white/10 bg-zinc-900/80 p-4 shadow-2xl shadow-cyan-500/10 backdrop-blur-xl sm:p-6">
            <div className="rounded-[1.5rem] border border-white/10 bg-zinc-950/80 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">Engagement pulse</p>
                  <p className="text-3xl font-semibold text-white">92% on track</p>
                </div>
                <div className="rounded-full bg-emerald-500/15 px-3 py-1 text-sm text-emerald-300">
                  +14% this quarter
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {[
                  ["Forecast accuracy", "97%"],
                  ["Client sentiment", "4.9/5"],
                  ["Delivery speed", "2.3x faster"],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                    <span className="text-sm text-zinc-400">{label}</span>
                    <span className="font-semibold text-white">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
