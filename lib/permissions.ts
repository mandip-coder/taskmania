import { USER_ROLES } from "@/lib/constants";
import { SafeUser, IProject, ITask } from "@/types";
import mongoose from "mongoose";

// Helper to safely compare ObjectIds, strings, or objects with _id
function areIdsEqual(id1: any, id2: any): boolean {
  if (!id1 || !id2) return false;

  const str1 = id1.toString();
  const str2 = id2.toString();

  // Handle simple string comparison
  if (str1 === str2) return true;

  // Handle objects with _id (like populated fields or lean objects)
  const val1 = id1._id ? id1._id.toString() : str1;
  const val2 = id2._id ? id2._id.toString() : str2;

  return val1 === val2;
}

/**
 * Check if user is an admin
 */
export function isAdmin(user: SafeUser): boolean {
  return user.role === USER_ROLES.ADMIN;
}

/**
 * Check if user is a project manager
 */
export function isProjectManager(user: SafeUser): boolean {
  return user.role === USER_ROLES.PROJECT_MANAGER || isAdmin(user);
}

/**
 * Check if user can view a project
 */
export function canViewProject(user: SafeUser, project: IProject | any): boolean {
  if (isAdmin(user)) return true;

  const userId = user._id;

  // Handle owner comparison safely
  const isOwner = areIdsEqual(project.owner, userId);

  // Handle members comparison safely
  const isMember = Array.isArray(project.members) && project.members.some((member: any) =>
    areIdsEqual(member, userId)
  );

  return isOwner || isMember;
}

/**
 * Check if user can update a project
 */
export function canUpdateProject(user: SafeUser, project: IProject | any): boolean {
  if (isAdmin(user)) return true;

  const userId = user._id;
  return areIdsEqual(project.owner, userId);
}

/**
 * Check if user can delete a project
 */
export function canDeleteProject(user: SafeUser, project: IProject | any): boolean {
  return canUpdateProject(user, project);
}

/**
 * Check if user can manage project members
 */
export function canManageMembers(user: SafeUser, project: IProject | any): boolean {
  return canUpdateProject(user, project);
}

/**
 * Check if user can create tasks in a project
 */
export function canCreateTask(user: SafeUser, project: IProject | any): boolean {
  if (isAdmin(user)) return true;

  const userId = user._id;
  return areIdsEqual(project.owner, userId);
}

/**
 * Check if user can update a task
 */
export function canUpdateTask(user: SafeUser, task: ITask | any, project: IProject | any): boolean {
  if (isAdmin(user)) return true;

  const userId = user._id;

  // Project owner can update any task
  if (areIdsEqual(project.owner, userId)) return true;

  // Assignee can update their own task
  if (task.assignee && areIdsEqual(task.assignee, userId)) return true;

  return false;
}

/**
 * Check if user can delete a task
 */
export function canDeleteTask(user: SafeUser, project: IProject | any): boolean {
  if (isAdmin(user)) return true;

  const userId = user._id;
  return areIdsEqual(project.owner, userId);
}

/**
 * Check if user can assign tasks
 */
export function canAssignTask(user: SafeUser, project: IProject | any): boolean {
  return canCreateTask(user, project);
}

/**
 * Check if user can delete a comment
 */
export function canDeleteComment(
  user: SafeUser,
  commentAuthorId: mongoose.Types.ObjectId | string,
  project: IProject | any
): boolean {
  if (isAdmin(user)) return true;

  const userId = user._id;

  // Project owner can delete any comment
  if (areIdsEqual(project.owner, userId)) return true;

  // Comment author can delete their own comment
  if (areIdsEqual(commentAuthorId, userId)) return true;

  return false;
}

/**
 * Check if user can create projects
 */
export function canCreateProject(user: SafeUser): boolean {
  return isProjectManager(user);
}
