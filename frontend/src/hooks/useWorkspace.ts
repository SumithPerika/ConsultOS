"use client";

import { useWorkspaceStore } from "@/store/workspace";

export const useWorkspace = () =>
  useWorkspaceStore();

export const useWorkspacePhase = () =>
  useWorkspaceStore((s) => s.phase);

export const useWorkspaceProgress = () =>
  useWorkspaceStore((s) => s.progress);

export const useWorkspaceDeliverables = () =>
  useWorkspaceStore((s) => s.deliverables);

export const useWorkspaceAgents = () =>
  useWorkspaceStore((s) => s.agents);

export const useWorkspaceActivities = () =>
  useWorkspaceStore((s) => s.activities);

export const useWorkspaceHealth = () =>
  useWorkspaceStore((s) => s.health);