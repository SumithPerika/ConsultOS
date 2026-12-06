"use client";

import {
  createContext,
  useContext,
  ReactNode,
} from "react";

import { ProjectApiResponse } from "@/services/project.service";

interface WorkspaceContextType {
  project: ProjectApiResponse;
}

const WorkspaceContext =
  createContext<WorkspaceContextType | null>(null);

export function WorkspaceProvider({
  project,
  children,
}: {
  project: ProjectApiResponse;
  children: ReactNode;
}) {
  return (
    <WorkspaceContext.Provider
      value={{ project }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error(
      "useWorkspace must be used inside WorkspaceProvider"
    );
  }

  return context;
}