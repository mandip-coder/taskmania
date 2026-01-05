import { z } from "zod";
import { TASK_PRIORITY, TASK_STATUS } from "@/lib/constants";

// Helper schemas
const subtaskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  completed: z.boolean().default(false),
  _id: z.any().optional(), // For updates
});

const estimatesSchema = z.object({
  points: z.number().min(0).optional(),
  timeEst: z.number().min(0).optional(),
  timeSpent: z.number().min(0).optional(),
});

export const createTaskSchema = z.object({
  title: z.string().min(1, "Task title is required").max(200, "Task title cannot exceed 200 characters"),
  description: z.string().optional(),
  project: z.string().min(1, "Project ID is required"),
  assignee: z.string().optional(),
  priority: z.enum([TASK_PRIORITY.LOW, TASK_PRIORITY.MEDIUM, TASK_PRIORITY.HIGH, TASK_PRIORITY.URGENT]).optional(),
  status: z.enum([TASK_STATUS.TODO, TASK_STATUS.IN_PROGRESS, TASK_STATUS.REVIEW, TASK_STATUS.DONE]).optional(),
  dueDate: z.string().optional(),
  // New Fields
  subtasks: z.array(subtaskSchema).optional(),
  labels: z.array(z.string()).optional(),
  estimates: estimatesSchema.optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1, "Task title is required").max(200, "Task title cannot exceed 200 characters").optional(),
  description: z.string().optional(),
  assignee: z.string().optional().nullable(),
  priority: z.enum([TASK_PRIORITY.LOW, TASK_PRIORITY.MEDIUM, TASK_PRIORITY.HIGH, TASK_PRIORITY.URGENT]).optional(),
  status: z.enum([TASK_STATUS.TODO, TASK_STATUS.IN_PROGRESS, TASK_STATUS.REVIEW, TASK_STATUS.DONE]).optional(),
  dueDate: z.string().optional().nullable(),
  // New Fields
  subtasks: z.array(subtaskSchema).optional(),
  labels: z.array(z.string()).optional(),
  estimates: estimatesSchema.optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
