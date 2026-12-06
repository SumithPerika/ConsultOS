import { ProjectSchema } from "../schemas/projectschema";

export const defaultProject: ProjectSchema = {
  projectName: "",
  clientName: "",
  industry: "SaaS",
  description: "",

  discoveryMethod: "manual",
  discoveryNotes: "",

  timeline: "1-month",

  teamSize: 3,

  priority: "medium",
};