"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";

import { AIInsights } from "@/components/discovery/AIInsights";
import { ClarificationPanel } from "@/components/discovery/ClarificationPanel";
import { ProcessingStatus } from "@/components/discovery/ProcessingStatus";
import { RequirementSummary } from "@/components/discovery/RequirementSummary";
import { UploadedFiles } from "@/components/discovery/UploadedFiles";
import { UploadZone } from "@/components/discovery/UploadZone";
import { useDiscoveryStore } from "@/store/discovery";

export function DiscoveryWorkspace() {
  const params = useParams();
  const projectId =
    typeof params.projectId === "string"
      ? params.projectId
      : undefined;

  const resetDiscovery = useDiscoveryStore(
    (state) => state.resetDiscovery
  );

  const previousProjectId = useRef<string | undefined>(undefined);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (
      previousProjectId.current !== undefined &&
      previousProjectId.current !== projectId
    ) {
      resetDiscovery();
    }

    previousProjectId.current = projectId;
  }, [projectId, resetDiscovery]);

  const refreshDocuments = () => {
    setRefreshKey((current) => current + 1);
  };

  return (
    <div className="space-y-6">
      <UploadZone onUploadComplete={refreshDocuments} />

      <UploadedFiles refreshKey={refreshKey} />

      <ProcessingStatus />

      <div className="grid gap-6 xl:grid-cols-2">
        <RequirementSummary />
        <AIInsights />
      </div>

      <ClarificationPanel />
    </div>
  );
}
