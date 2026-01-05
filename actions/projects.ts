"use server";

import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/session";
import {
  canCreateProject,
  canViewProject,
  canUpdateProject,
  canDeleteProject,
  canManageMembers,
} from "@/lib/permissions";
import Project from "@/models/Project";
import User from "@/models/User";
import ActivityLog from "@/models/ActivityLog";
import {
  createProjectSchema,
  updateProjectSchema,
  type CreateProjectInput,
  type UpdateProjectInput,
} from "@/lib/validations/project";
import { ACTIVITY_ACTIONS } from "@/lib/constants";
import mongoose from "mongoose";

/**
 * Create a new project
 */
export async function createProject(data: CreateProjectInput) {
  try {
    const user = await requireAuth();

    // Check permission
    if (!canCreateProject(user)) {
      return { success: false, error: "You don't have permission to create projects" };
    }

    // Validate input
    const validatedFields = createProjectSchema.safeParse(data);
    if (!validatedFields.success) {
      return { success: false, error: validatedFields.error.issues[0].message };
    }

    await connectDB();

    const ownerId = new mongoose.Types.ObjectId(user._id);

    // Create project
    const project = await Project.create({
      ...validatedFields.data,
      owner: ownerId,
      members: [ownerId], // Owner is automatically a member
    });

    // Log activity
    try {
      await ActivityLog.create({
        project: project._id,
        user: ownerId,
        action: ACTIVITY_ACTIONS.PROJECT_CREATED,
        metadata: { projectName: project.name },
      });
    } catch (logError) {
      console.error("Failed to log activity:", logError);
      // Don't fail the request if logging fails
    }

    // Explicitly construct simple object to avoid serialization issues
    return {
      success: true,
      data: {
        _id: project._id.toString(),
        name: project.name,
        description: project.description || "",
        status: project.status,
      },
    };
  } catch (error: any) {
    console.error("Create project error:", error);
    return { success: false, error: "Failed to create project" };
  }
}

/**
 * Get all projects for the current user
 */
export async function getProjects() {
  try {
    const user = await requireAuth();
    await connectDB();

    const userId = new mongoose.Types.ObjectId(user._id);

    // Get projects where user is owner or member
    const projects = await Project.find({
      $or: [{ owner: userId }, { members: userId }],
    })
      .populate("owner", "name email avatar")
      .populate("members", "name email avatar")
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true,
      data: JSON.parse(JSON.stringify(projects)) // Ensure complete serialization
    };
  } catch (error) {
    console.error("Get projects error:", error);
    return { success: false, error: "Failed to fetch projects" };
  }
}

/**
 * Get a single project by ID
 */
export async function getProject(projectId: string) {
  try {
    const user = await requireAuth();
    await connectDB();

    const project = await Project.findById(projectId)
      .populate("owner", "name email avatar role")
      .populate("members", "name email avatar role")
      .lean();

    if (!project) {
      return { success: false, error: "Project not found" };
    }

    // Check permission
    // Note: canViewProject expects a Mongoose document or an object with _id and owner/members that can be compared.
    // When using .lean(), the project object is a plain JavaScript object.
    // If canViewProject relies on Mongoose methods like .equals() on ObjectIds,
    // it might need adjustment or the ObjectIds in the lean object might need to be converted.
    // For now, assuming canViewProject can handle plain objects with _id properties.
    if (!canViewProject(user, project)) {
      return { success: false, error: "You don't have permission to view this project" };
    }

    return {
      success: true,
      data: JSON.parse(JSON.stringify(project))
    };
  } catch (error) {
    console.error("Get project error:", error);
    return { success: false, error: "Failed to fetch project" };
  }
}

/**
 * Update a project
 */
export async function updateProject(projectId: string, data: UpdateProjectInput) {
  try {
    const user = await requireAuth();
    await connectDB();

    const project = await Project.findById(projectId);

    if (!project) {
      return { success: false, error: "Project not found" };
    }

    // Check permission
    if (!canUpdateProject(user, project)) {
      return { success: false, error: "You don't have permission to update this project" };
    }

    // Validate input
    const validatedFields = updateProjectSchema.safeParse(data);
    if (!validatedFields.success) {
      return { success: false, error: validatedFields.error.issues[0].message };
    }

    // Update project
    Object.assign(project, validatedFields.data);
    await project.save();

    // Log activity
    await ActivityLog.create({
      project: project._id,
      user: user._id,
      action: ACTIVITY_ACTIONS.PROJECT_UPDATED,
      metadata: { updates: validatedFields.data },
    });

    return { success: true, data: project };
  } catch (error) {
    console.error("Update project error:", error);
    return { success: false, error: "Failed to update project" };
  }
}

/**
 * Delete a project
 */
export async function deleteProject(projectId: string) {
  try {
    const user = await requireAuth();
    await connectDB();

    const project = await Project.findById(projectId);

    if (!project) {
      return { success: false, error: "Project not found" };
    }

    // Check permission
    if (!canDeleteProject(user, project)) {
      return { success: false, error: "You don't have permission to delete this project" };
    }

    // Delete project
    await project.deleteOne();

    // Note: In production, you might want to cascade delete tasks, comments, etc.
    // or implement soft delete

    return { success: true, message: "Project deleted successfully" };
  } catch (error) {
    console.error("Delete project error:", error);
    return { success: false, error: "Failed to delete project" };
  }
}

/**
 * Add a member to a project
 */
export async function assignMember(projectId: string, userId: string) {
  try {
    const currentUser = await requireAuth();
    await connectDB();

    const project = await Project.findById(projectId);

    if (!project) {
      return { success: false, error: "Project not found" };
    }

    // Check permission
    if (!canManageMembers(currentUser, project)) {
      return { success: false, error: "You don't have permission to manage members" };
    }

    // Check if user exists
    const userToAdd = await User.findById(userId);
    if (!userToAdd) {
      return { success: false, error: "User not found" };
    }

    // Check if already a member
    const userObjectId = new mongoose.Types.ObjectId(userId);
    if (project.members.some((memberId) => memberId.equals(userObjectId))) {
      return { success: false, error: "User is already a member" };
    }

    // Add member
    project.members.push(userObjectId);
    await project.save();

    // Log activity
    await ActivityLog.create({
      project: project._id,
      user: currentUser._id,
      action: ACTIVITY_ACTIONS.MEMBER_ADDED,
      metadata: { addedUser: userToAdd.name },
    });

    return { success: true, message: "Member added successfully" };
  } catch (error) {
    console.error("Assign member error:", error);
    return { success: false, error: "Failed to add member" };
  }
}

/**
 * Remove a member from a project
 */
export async function removeMember(projectId: string, userId: string) {
  try {
    const currentUser = await requireAuth();
    await connectDB();

    const project = await Project.findById(projectId);

    if (!project) {
      return { success: false, error: "Project not found" };
    }

    // Check permission
    if (!canManageMembers(currentUser, project)) {
      return { success: false, error: "You don't have permission to manage members" };
    }

    // Cannot remove owner
    const userObjectId = new mongoose.Types.ObjectId(userId);
    if (project.owner.equals(userObjectId)) {
      return { success: false, error: "Cannot remove project owner" };
    }

    // Remove member
    project.members = project.members.filter((memberId) => !memberId.equals(userObjectId));
    await project.save();

    // Log activity
    const removedUser = await User.findById(userId);
    await ActivityLog.create({
      project: project._id,
      user: currentUser._id,
      action: ACTIVITY_ACTIONS.MEMBER_REMOVED,
      metadata: { removedUser: removedUser?.name },
    });

    return { success: true, message: "Member removed successfully" };
  } catch (error) {
    console.error("Remove member error:", error);
    return { success: false, error: "Failed to remove member" };
  }
}
