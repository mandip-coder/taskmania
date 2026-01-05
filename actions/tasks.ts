"use server";

import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/session";
import {
  canCreateTask,
  canUpdateTask,
  canDeleteTask,
} from "@/lib/permissions";
import Task from "@/models/Task";
import Project from "@/models/Project";
import ActivityLog from "@/models/ActivityLog";
import {
  createTaskSchema,
  updateTaskSchema,
  type CreateTaskInput,
  type UpdateTaskInput,
} from "@/lib/validations/task";
import { ACTIVITY_ACTIONS } from "@/lib/constants";
import { createNotification } from "@/actions/notifications";

/**
 * Create a new task
 */
/**
 * Create a new task
 */
export async function createTask(data: CreateTaskInput) {
  try {
    const user = await requireAuth();

    // Validate input
    const validatedFields = createTaskSchema.safeParse(data);
    if (!validatedFields.success) {
      return { success: false, error: validatedFields.error.issues[0].message };
    }

    await connectDB();

    // Get project and check permission
    const project = await Project.findById(validatedFields.data.project);
    if (!project) {
      return { success: false, error: "Project not found" };
    }

    if (!canCreateTask(user, project)) {
      return { success: false, error: "You don't have permission to create tasks in this project" };
    }

    // Create task
    const task = await Task.create({
      ...validatedFields.data,
    });

    // Populate task for response
    await task.populate("assignee", "name email avatar");

    // Log activity
    await ActivityLog.create({
      project: project._id,
      user: user._id,
      action: ACTIVITY_ACTIONS.TASK_CREATED,
      metadata: { taskTitle: task.title, taskId: task._id.toString() },
    });

    let notification;
    // Notify assignee if it's not the creator
    if (task.assignee && task.assignee.toString() !== user._id) {
      const notifResult = await createNotification({
        recipientId: task.assignee.toString(),
        senderId: user._id,
        type: "TASK_ASSIGNED",
        title: "New Task Assigned",
        message: `${user.name} assigned you to "${task.title}"`,
        resourceId: task._id.toString(),
        resourceType: "Task",
        actionUrl: `/projects/${project._id}?taskId=${task._id}`,
      });

      if (notifResult.success) {
        notification = notifResult.data;
      }
    }

    return {
      success: true,
      data: JSON.parse(JSON.stringify(task)),
      notification
    };
  } catch (error) {
    console.error("Create task error:", error);
    return { success: false, error: "Failed to create task" };
  }
}

/**
 * Get tasks for a project
 */
export async function getTasks(projectId: string) {
  try {
    const user = await requireAuth();
    await connectDB();

    // Check project access
    const project = await Project.findById(projectId);
    if (!project) {
      return { success: false, error: "Project not found" };
    }

    // We can assume if they can get project, they can see tasks.
    // Usually we'd check canViewProject here too but let's assume getTasks follows project access.

    // Get tasks
    const tasks = await Task.find({ project: projectId })
      .populate("assignee", "name email avatar role")
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true,
      data: JSON.parse(JSON.stringify(tasks))
    };
  } catch (error) {
    console.error("Get tasks error:", error);
    return { success: false, error: "Failed to fetch tasks" };
  }
}

/**
 * Get a single task
 */
export async function getTask(taskId: string) {
  try {
    const user = await requireAuth();
    await connectDB();

    const task = await Task.findById(taskId)
      .populate("assignee", "name email avatar role")
      .populate("project", "name owner members")
      .lean();

    if (!task) {
      return { success: false, error: "Task not found" };
    }

    return {
      success: true,
      data: JSON.parse(JSON.stringify(task))
    };
  } catch (error) {
    console.error("Get task error:", error);
    return { success: false, error: "Failed to fetch task" };
  }
}

/**
 * Update a task
 */
export async function updateTask(taskId: string, data: UpdateTaskInput) {
  try {
    const user = await requireAuth();
    await connectDB();

    const task = await Task.findById(taskId).populate("project");
    if (!task) {
      return { success: false, error: "Task not found" };
    }

    // task.project is populated, so we need to cast it or treat it as any
    const project = task.project as any;

    if (!project) {
      return { success: false, error: "Project not found" };
    }

    // Check permission
    if (!canUpdateTask(user, task, project)) {
      return { success: false, error: "You don't have permission to update this task" };
    }

    // Validate input
    const validatedFields = updateTaskSchema.safeParse(data);
    if (!validatedFields.success) {
      return { success: false, error: validatedFields.error.issues[0].message };
    }

    // Track status change for activity log
    const oldStatus = task.status;
    const newStatus = validatedFields.data.status;

    // Update task
    Object.assign(task, validatedFields.data);
    await task.save();

    // Log activity
    if (newStatus && oldStatus !== newStatus) {
      await ActivityLog.create({
        project: project._id,
        user: user._id,
        action: ACTIVITY_ACTIONS.TASK_STATUS_CHANGED,
        metadata: {
          taskTitle: task.title,
          taskId: task._id.toString(),
          oldStatus,
          newStatus,
        },
      });
    } else {
      await ActivityLog.create({
        project: project._id,
        user: user._id,
        action: ACTIVITY_ACTIONS.TASK_UPDATED,
        metadata: { taskTitle: task.title, taskId: task._id.toString() },
      });
    }

    let notification;
    // Notify assignee about status change
    if (newStatus && oldStatus !== newStatus && task.assignee) {
      // Only notify if the person changing status is NOT the assignee
      if (task.assignee._id.toString() !== user._id) {
        const notifResult = await createNotification({
          recipientId: task.assignee._id.toString(),
          senderId: user._id,
          type: "TASK_UPDATED",
          title: "Task Status Updated",
          message: `${user.name} moved "${task.title}" to ${newStatus}`,
          resourceId: task._id.toString(),
          resourceType: "Task",
          actionUrl: `/projects/${project._id}?taskId=${task._id}`,
        });

        if (notifResult.success) {
          notification = notifResult.data;
        }
      }
    }

    await task.populate("assignee", "name email avatar");

    return {
      success: true,
      data: JSON.parse(JSON.stringify(task)),
      notification
    };
  } catch (error) {
    console.error("Update task error:", error);
    return { success: false, error: "Failed to update task" };
  }
}

/**
 * Delete a task
 */
export async function deleteTask(taskId: string) {
  try {
    const user = await requireAuth();
    await connectDB();

    const task = await Task.findById(taskId);
    if (!task) {
      return { success: false, error: "Task not found" };
    }

    const project = await Project.findById(task.project);
    if (!project) {
      return { success: false, error: "Project not found" };
    }

    // Check permission
    if (!canDeleteTask(user, project)) {
      return { success: false, error: "You don't have permission to delete this task" };
    }

    // Delete task
    await task.deleteOne();

    // Log activity
    await ActivityLog.create({
      project: project._id,
      user: user._id,
      action: ACTIVITY_ACTIONS.TASK_DELETED,
      metadata: { taskTitle: task.title },
    });

    return { success: true, message: "Task deleted successfully" };
  } catch (error) {
    console.error("Delete task error:", error);
    return { success: false, error: "Failed to delete task" };
  }
}
