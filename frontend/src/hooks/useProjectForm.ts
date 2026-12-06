import { useForm } from "react-hook-form";
import { ProjectFormData } from "@/types/project";

const defaultValues: ProjectFormData = {
  projectName: "",
  clientName: "",
  industry: "SaaS",
  description: "",

  discoveryMethod: "manual",
  discoveryNotes: "",
  uploadedFiles: [],

  documentsRequired: [],
  timeline: "1-month",
  teamSize: 3,
  priority: "medium",

  outputs: {
    brd: false,
    prd: true,
    srs: false,
    architecture: true,
    userStories: true,
    uiFlows: false,
    testCases: false,
  },
};

export function useProjectForm() {
  return useForm<ProjectFormData>({
    defaultValues,
    mode: "onChange",
  });
}