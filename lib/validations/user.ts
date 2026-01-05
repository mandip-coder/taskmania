import { z } from "zod";
import { USER_ROLES } from "@/lib/constants";

// Schema for creating a new user
export const createUserSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum([USER_ROLES.ADMIN, USER_ROLES.PROJECT_MANAGER, USER_ROLES.TEAM_MEMBER]),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

// Schema for updating user role
export const updateRoleSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  role: z.enum([USER_ROLES.ADMIN, USER_ROLES.PROJECT_MANAGER, USER_ROLES.TEAM_MEMBER]),
});

export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;

// Schema for deleting user
export const deleteUserSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
});

export type DeleteUserInput = z.infer<typeof deleteUserSchema>;
