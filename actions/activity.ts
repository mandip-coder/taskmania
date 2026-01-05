"use server";

import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/session";
import ActivityLog from "@/models/ActivityLog";

/**
 * Get activity logs for a project
 */
export async function getActivityLogs(projectId: string, limit: number = 50) {
  try {
    await requireAuth();
    await connectDB();

    const activities = await ActivityLog.find({ project: projectId })
      .populate("user", "name email avatar")
      .sort({ createdAt: -1 })
      .limit(limit);

    return { success: true, data: activities };
  } catch (error) {
    console.error("Get activity logs error:", error);
    return { success: false, error: "Failed to fetch activity logs" };
  }
}
