import { z } from "zod";

export const createCommentSchema = z.object({
  task: z.string().min(1, "Task ID is required"),
  content: z.string().min(1, "Comment content is required").max(1000, "Comment cannot exceed 1000 characters"),
});

export const updateCommentSchema = z.object({
  content: z.string().min(1, "Comment content is required").max(1000, "Comment cannot exceed 1000 characters"),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type UpdateCommentInput = z.infer<typeof updateCommentSchema>;
