"use server";

import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Notification from "@/models/Notification";
import { revalidatePath } from "next/cache";

export async function getNotifications(limit = 20) {
  try {
    const session = await getServerSession(authConfig);
    if (!session?.user) {
      return { success: false, error: "Unauthorized" };
    }

    await connectDB();

    const notifications = await Notification.find({ recipient: session.user.id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("sender", "name image")
      .lean();

    // Convert ObjectIds to strings
    const serializedNotifications = notifications.map((notif: any) => ({
      ...notif,
      _id: notif._id.toString(),
      recipient: notif.recipient.toString(),
      sender: {
        ...notif.sender,
        _id: notif.sender._id.toString(),
      },
      resourceId: notif.resourceId.toString(),
      createdAt: notif.createdAt.toISOString(),
    }));

    return { success: true, data: serializedNotifications };
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return { success: false, error: "Failed to fetch notifications" };
  }
}

export async function getUnreadCount() {
  try {
    const session = await getServerSession(authConfig);
    if (!session?.user) {
      return { success: false, error: "Unauthorized" };
    }

    await connectDB();

    const count = await Notification.countDocuments({
      recipient: session.user.id,
      isRead: false,
    });

    return { success: true, count };
  } catch (error) {
    console.error("Error counting unread notifications:", error);
    return { success: false, error: "Failed to count notifications" };
  }
}

export async function markAsRead(notificationId: string) {
  try {
    const session = await getServerSession(authConfig);
    if (!session?.user) {
      return { success: false, error: "Unauthorized" };
    }

    await connectDB();

    await Notification.findOneAndUpdate(
      { _id: notificationId, recipient: session.user.id },
      { isRead: true }
    );

    revalidatePath("/notifications");
    return { success: true };
  } catch (error) {
    console.error("Error marking notification as read:", error);
    return { success: false, error: "Failed to update notification" };
  }
}

export async function markAllAsRead() {
  try {
    const session = await getServerSession(authConfig);
    if (!session?.user) {
      return { success: false, error: "Unauthorized" };
    }

    await connectDB();

    await Notification.updateMany(
      { recipient: session.user.id, isRead: false },
      { isRead: true }
    );

    revalidatePath("/notifications");
    return { success: true };
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    return { success: false, error: "Failed to update notifications" };
  }
}

// Internal function to create notification (not exposed as API, used by other actions)
export async function createNotification({
  recipientId,
  senderId,
  type,
  title,
  message,
  resourceId,
  resourceType,
  actionUrl,
}: {
  recipientId: string;
  senderId: string;
  type: string;
  title: string;
  message: string;
  resourceId: string;
  resourceType: string;
  actionUrl: string;
}) {
  try {
    if (recipientId === senderId) return { success: false }; // Don't notify self

    await connectDB();

    const notification = await Notification.create({
      recipient: recipientId,
      sender: senderId,
      type,
      title,
      message,
      resourceId,
      resourceType,
      actionUrl,
    });

    const populatedNotification = await Notification.findById(notification._id)
      .populate("sender", "name image")
      .lean();

    // Serialize for returned data (to be sent via socket)
    const serialized = {
      ...populatedNotification,
      _id: populatedNotification._id.toString(),
      recipient: populatedNotification.recipient.toString(),
      sender: {
        ...populatedNotification.sender,
        _id: populatedNotification.sender._id.toString(),
      },
      resourceId: populatedNotification.resourceId.toString(),
      createdAt: populatedNotification.createdAt.toISOString(),
    };

    return { success: true, data: serialized };
  } catch (error) {
    console.error("Error creating notification:", error);
    return { success: false, error: "Failed to create notification" };
  }
}
