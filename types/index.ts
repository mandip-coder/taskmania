import { UserRole, ProjectStatus, TaskPriority, TaskStatus, ActivityAction } from "@/lib/constants";
import { IUser } from "@/models/User";
import { IProject } from "@/models/Project";
import { ITask } from "@/models/Task";
import { IComment } from "@/models/Comment";
import { IActivityLog } from "@/models/ActivityLog";

// Re-export model interfaces
export type { IUser, IProject, ITask, IComment, IActivityLog };

// Client-safe user type (without password)
export type SafeUser = Omit<IUser, "password" | "comparePassword"> & {
  _id: string;
};

// Populated types for frontend use
export type PopulatedProject = Omit<IProject, "owner" | "members"> & {
  _id: string;
  owner: SafeUser;
  members: SafeUser[];
};

export type PopulatedTask = Omit<ITask, "project" | "assignee"> & {
  _id: string;
  project: string | PopulatedProject;
  assignee?: SafeUser;
};

export type PopulatedComment = Omit<IComment, "task" | "author"> & {
  _id: string;
  task: string;
  author: SafeUser;
};

export type PopulatedActivityLog = Omit<IActivityLog, "project" | "user"> & {
  _id: string;
  project: string;
  user: SafeUser;
};

// Form input types
export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface CreateProjectInput {
  name: string;
  description?: string;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string;
  status?: ProjectStatus;
}

export interface SubtaskInput {
  title: string;
  completed: boolean;
}

export interface EstimatesInput {
  points?: number;
  timeEst?: number;
  timeSpent?: number;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  project: string;
  assignee?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  dueDate?: Date;
  // New Fields
  subtasks?: SubtaskInput[];
  labels?: string[];
  estimates?: EstimatesInput;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  assignee?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  dueDate?: Date;
  // New Fields
  subtasks?: SubtaskInput[];
  labels?: string[];
  estimates?: EstimatesInput;
}

export interface CreateCommentInput {
  task: string;
  content: string;
}

export interface UpdateCommentInput {
  content: string;
}

// Socket.IO event types
export interface ServerToClientEvents {
  task_created: (task: PopulatedTask) => void;
  task_updated: (data: { taskId: string; updates: Partial<PopulatedTask> }) => void;
  task_deleted: (taskId: string) => void;
  task_moved: (data: { taskId: string; oldStatus: TaskStatus; newStatus: TaskStatus }) => void;
  comment_added: (comment: PopulatedComment) => void;
  comment_updated: (data: { commentId: string; content: string }) => void;
  comment_deleted: (commentId: string) => void;
  user_joined: (data: { userId: string; userName: string }) => void;
  user_left: (data: { userId: string }) => void;
  user_typing: (data: { userId: string; taskId: string; isTyping: boolean }) => void;
  activity_logged: (activity: PopulatedActivityLog) => void;
  error: (error: { message: string }) => void;
}

export interface ClientToServerEvents {
  join_project: (projectId: string) => void;
  leave_project: (projectId: string) => void;
  update_task: (data: { taskId: string; updates: UpdateTaskInput }) => void;
  create_comment: (data: CreateCommentInput) => void;
  typing_comment: (data: { taskId: string; isTyping: boolean }) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  user: SafeUser;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Filter and query types
export interface TaskFilters {
  project?: string;
  assignee?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
}

export interface ProjectFilters {
  status?: ProjectStatus;
  search?: string;
}
