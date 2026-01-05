import { z } from "zod";
import { PROJECT_STATUS } from "@/lib/constants";

export const createProjectSchema = z.object({
  name: z.string().min(1, "Project name is required").max(100, "Project name cannot exceed 100 characters"),
  description: z.string().max(500, "Description cannot exceed 500 characters").optional(),
});

export const updateProjectSchema = z.object({
  name: z.string().min(1, "Project name is required").max(100, "Project name cannot exceed 100 characters").optional(),
  description: z.string().max(500, "Description cannot exceed 500 characters").optional(),
  status: z.enum([PROJECT_STATUS.ACTIVE, PROJECT_STATUS.ARCHIVED, PROJECT_STATUS.COMPLETED]).optional(),
});

export const assignMemberSchema = z.object({
  projectId: z.string().min(1, "Project ID is required"),
  userId: z.string().min(1, "User ID is required"),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type AssignMemberInput = z.infer<typeof assignMemberSchema>;
