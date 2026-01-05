import { z } from "zod";

export const createMessageSchema = z.object({
  projectId: z.string().min(1, "Project ID is required"),
  content: z.string().min(1, "Message cannot be empty").max(1000, "Message is too long"),
});

export type CreateMessageInput = z.infer<typeof createMessageSchema>;
