"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, LogOut, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth";

const navItems = ["Product", "Solutions", "Pricing", "About"];

export function Navbar() {
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthStore((state) => state.hydrated);
  const hydrate = useAuthStore((state) => state.hydrate);
  const clearSession = useAuthStore((state) => state.clearSession);

  useEffect(() => {
    if (!hydrated) {
      hydrate();
    }
  }, [hydrated, hydrate]);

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

        <div className="flex items-center gap-3">
          {hydrated && user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="text-xs text-zinc-300">{user.full_name}</span>
              <button
                type="button"
                onClick={clearSession}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-zinc-300 transition hover:bg-white/5"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden text-xs font-medium text-zinc-300 transition hover:text-white sm:inline-block"
            >
              Sign in
            </Link>
          )}

          <Link href="/projects/new">
            <Button size="sm" className="hidden sm:inline-flex">
              New Project
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
