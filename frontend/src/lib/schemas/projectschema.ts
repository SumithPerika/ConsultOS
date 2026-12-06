import { z } from "zod";

export const projectSchema = z.object({
  projectName: z
    .string()
    .min(3, "Project name must be at least 3 characters"),

  clientName: z
    .string()
    .min(2, "Client name is required"),

  industry: z.string(),

  description: z
    .string()
    .min(20, "Please provide more project details"),

  discoveryMethod: z.enum([
    "manual",
    "upload",
    "meeting",
  ]),

  discoveryNotes: z.string().optional(),

  timeline: z.string(),

  teamSize: z.number(),

  priority: z.enum([
    "low",
    "medium",
    "high",
  ]),
});

export type ProjectSchema = z.infer<typeof projectSchema>;