"use client";

import { ReactNode } from "react";

import { ProjectSidebar } from "@/components/workspace/Sidebar";

interface WorkspaceLayoutProps {
  children: ReactNode;
}

export default function WorkspaceLayout({
  children,
}: WorkspaceLayoutProps) {
  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto flex max-w-[1800px] gap-6 px-6 py-6">
        <div className="hidden w-80 shrink-0 lg:block">
          <ProjectSidebar />
        </div>

        <section className="flex-1 space-y-6">
          {children}
        </section>
      </div>
    </main>
  );
}