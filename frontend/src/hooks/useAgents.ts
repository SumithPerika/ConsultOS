"use client";

import { useCallback, useEffect, useState } from "react";

import {
  AgentApiResponse,
  listAgents,
  runAgents,
} from "@/lib/services/agent.services";

export function useAgents(projectId: string | number | undefined) {
  const [agents, setAgents] = useState<AgentApiResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!projectId) {
      setAgents([]);
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const data = await listAgents(projectId);
      setAgents(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load agents."
      );
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    setLoading(true);
    refresh();
  }, [refresh]);

  const hasActiveAgents = agents.some(
    (agent) => agent.status === "Running" || agent.status === "Queued"
  );

  useEffect(() => {
    if (!projectId || !hasActiveAgents) {
      return;
    }

    const timer = setInterval(() => {
      refresh();
    }, 3000);

    return () => clearInterval(timer);
  }, [projectId, hasActiveAgents, refresh]);

  const startPipeline = useCallback(async () => {
    if (!projectId) return;

    try {
      setTriggering(true);
      setError(null);
      const updated = await runAgents(projectId);
      setAgents(updated);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to start AI pipeline."
      );
    } finally {
      setTriggering(false);
    }
  }, [projectId]);

  return {
    agents,
    loading,
    triggering,
    error,
    hasActiveAgents,
    refresh,
    startPipeline,
  };
}
