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
    .min(20, "Please provide a more detailed description"),
});

export type ProjectSchema = z.infer<typeof projectSchema>;