"use server";

import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/session";
import { canDeleteComment } from "@/lib/permissions";
import Comment from "@/models/Comment";
import Task from "@/models/Task";
import Project from "@/models/Project";
import ActivityLog from "@/models/ActivityLog";
import {
  createCommentSchema,
  updateCommentSchema,
  type CreateCommentInput,
  type UpdateCommentInput,
} from "@/lib/validations/comment";
import { ACTIVITY_ACTIONS } from "@/lib/constants";
import mongoose from "mongoose";
import { createNotification } from "@/actions/notifications";

/**
 * Add a comment to a task
 */
export async function addComment(data: CreateCommentInput) {
  try {
    const user = await requireAuth();

    // Validate input
    const validatedFields = createCommentSchema.safeParse(data);
    if (!validatedFields.success) {
      return { success: false, error: validatedFields.error.issues[0].message };
    }

    await connectDB();

    // Check if task exists
    const task = await Task.findById(validatedFields.data.task);
    if (!task) {
      return { success: false, error: "Task not found" };
    }

    // Create comment
    const comment = await Comment.create({
      ...validatedFields.data,
      author: user._id,
    });

    // Populate author
    await comment.populate("author", "name email avatar");

    // Log activity
    await ActivityLog.create({
      project: task.project,
      user: user._id,
      action: ACTIVITY_ACTIONS.COMMENT_ADDED,
      metadata: {
        taskId: task._id.toString(),
        commentId: comment._id.toString(),
      },
    });

    // Notify task assignee if someone else comments
    if (task.assignee && task.assignee.toString() !== user._id) {
      await createNotification({
        recipientId: task.assignee.toString(),
        senderId: user._id,
        type: "COMMENT_ADDED",
        title: "New Comment",
        message: `${user.name} commented on "${task.title}"`,
        resourceId: comment._id.toString(),
        resourceType: "Task",
        actionUrl: `/projects/${task.project}?taskId=${task._id}`,
      });
    }

    return { success: true, data: JSON.parse(JSON.stringify(comment)) };
  } catch (error) {
    console.error("Add comment error:", error);
    return { success: false, error: "Failed to add comment" };
  }
}

/**
 * Get comments for a task
 */
export async function getComments(taskId: string) {
  try {
    await requireAuth();
    await connectDB();

    const comments = await Comment.find({ task: taskId })
      .populate("author", "name email avatar")
      .lean();

    return { success: true, data: JSON.parse(JSON.stringify(comments)) };
  } catch (error) {
    console.error("Get comments error:", error);
    return { success: false, error: "Failed to fetch comments" };
  }
}

/**
 * Update a comment
 */
export async function updateComment(commentId: string, data: UpdateCommentInput) {
  try {
    const user = await requireAuth();
    await connectDB();

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return { success: false, error: "Comment not found" };
    }

    // Only author can update their comment
    const userId = new mongoose.Types.ObjectId(user._id);
    if (!comment.author.equals(userId)) {
      return { success: false, error: "You can only edit your own comments" };
    }

    // Validate input
    const validatedFields = updateCommentSchema.safeParse(data);
    if (!validatedFields.success) {
      return { success: false, error: validatedFields.error.issues[0].message };
    }

    // Update comment
    comment.content = validatedFields.data.content;
    await comment.save();

    await comment.populate("author", "name email avatar");

    return { success: true, data: JSON.parse(JSON.stringify(comment)) };
  } catch (error) {
    console.error("Update comment error:", error);
    return { success: false, error: "Failed to update comment" };
  }
}

/**
 * Delete a comment
 */
export async function deleteComment(commentId: string) {
  try {
    const user = await requireAuth();
    await connectDB();

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return { success: false, error: "Comment not found" };
    }

    // Get task and project for permission check
    const task = await Task.findById(comment.task);
    if (!task) {
      return { success: false, error: "Task not found" };
    }

    const project = await Project.findById(task.project);
    if (!project) {
      return { success: false, error: "Project not found" };
    }

    // Check permission
    if (!canDeleteComment(user, comment.author, project)) {
      return { success: false, error: "You don't have permission to delete this comment" };
    }

    // Delete comment
    await comment.deleteOne();

    return { success: true, message: "Comment deleted successfully" };
  } catch (error) {
    console.error("Delete comment error:", error);
    return { success: false, error: "Failed to delete comment" };
  }
}
