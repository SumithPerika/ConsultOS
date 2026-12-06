"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

const navItems = ["Product", "Solutions", "Pricing", "About"];

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-zinc-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="ConsultOS home">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-lg shadow-cyan-500/20">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-[0.2em] text-zinc-100 uppercase">
              ConsultOS
            </p>
            <p className="text-xs text-zinc-400">AI operating system for consulting</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-zinc-400 md:flex">
          {navItems.map((item) => (
            <Link key={item} href={`#${item.toLowerCase()}`} className="transition hover:text-white">
              {item}
            </Link>
          ))}
          <Link href="/projects" className="text-cyan-300 transition hover:text-cyan-200">
            Workspaces
          </Link>
        </nav>

        <Link href="/projects/new">
          <Button size="sm" className="hidden sm:inline-flex">
            New Project
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </header>
  );
}
