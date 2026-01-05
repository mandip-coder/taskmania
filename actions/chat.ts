"use server";

import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/session";
import { canViewProject } from "@/lib/permissions";
import Message from "@/models/Message";
import Project from "@/models/Project";
import { createMessageSchema, type CreateMessageInput } from "@/lib/validations/chat";

export async function sendMessage(data: CreateMessageInput) {
  try {
    const user = await requireAuth();

    // Validate input
    const validatedFields = createMessageSchema.safeParse(data);
    if (!validatedFields.success) {
      return { success: false, error: validatedFields.error.issues[0].message };
    }

    await connectDB();

    const { projectId, content } = validatedFields.data;

    // Check project exists and user access
    const project = await Project.findById(projectId);
    if (!project) {
      return { success: false, error: "Project not found" };
    }

    if (!canViewProject(user, project)) {
      return { success: false, error: "You don't have permission to chat in this project" };
    }

    // Create message
    const message = await Message.create({
      content,
      sender: user._id,
      project: projectId,
      readBy: [user._id]
    });

    await message.populate("sender", "name email avatar");

    return {
      success: true,
      data: JSON.parse(JSON.stringify(message))
    };
  } catch (error) {
    console.error("Send message error:", error);
    return { success: false, error: "Failed to send message" };
  }
}

export async function getMessages(projectId: string) {
  try {
    const user = await requireAuth();
    await connectDB();

    const project = await Project.findById(projectId);
    if (!project) {
      return { success: false, error: "Project not found" };
    }

    if (!canViewProject(user, project)) {
      return { success: false, error: "Access denied" };
    }

    const messages = await Message.find({ project: projectId })
      .populate("sender", "name email avatar")
      .sort({ createdAt: 1 }) // Oldest first
      .limit(100)
      .lean();

    return {
      success: true,
      data: JSON.parse(JSON.stringify(messages))
    };
  } catch (error) {
    console.error("Get messages error:", error);
    return { success: false, error: "Failed to fetch messages" };
  }
}

export async function markMessagesAsRead(projectId: string) {
  try {
    const user = await requireAuth();
    await connectDB();

    await Message.updateMany(
      { project: projectId, readBy: { $ne: user._id } },
      { $addToSet: { readBy: user._id } }
    );

    return { success: true };
  } catch (error) {
    console.error("Mark read error:", error);
    return { success: false };
  }
}

export async function getUnreadCount(projectId: string) {
  try {
    const user = await requireAuth();
    await connectDB();

    const count = await Message.countDocuments({
      project: projectId,
      readBy: { $ne: user._id }
    });

    return { success: true, count };
  } catch (error) {
    return { success: false, count: 0 };
  }
}
