import mongoose, { Schema, Document } from "mongoose";

export interface INotification extends Document {
  recipient: mongoose.Types.ObjectId; // User who receives the notification
  sender: mongoose.Types.ObjectId;    // User who triggered the notification
  type: "TASK_ASSIGNED" | "TASK_UPDATED" | "COMMENT_ADDED" | "PROJECT_INVITE" | "MEMBER_ADDED";
  title: string;
  message: string;
  resourceId: mongoose.Types.ObjectId; // ID of Task or Project
  resourceType: "Task" | "Project";
  isRead: boolean;
  actionUrl: string;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    recipient: { type: Schema.Types.ObjectId, ref: "User", required: true },
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["TASK_ASSIGNED", "TASK_UPDATED", "COMMENT_ADDED", "PROJECT_INVITE", "MEMBER_ADDED"],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    resourceId: { type: Schema.Types.ObjectId, required: true, refPath: "resourceType" },
    resourceType: { type: String, required: true, enum: ["Task", "Project"] },
    isRead: { type: Boolean, default: false },
    actionUrl: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Indexes for fast retrieval
NotificationSchema.index({ recipient: 1, createdAt: -1 });
NotificationSchema.index({ recipient: 1, isRead: 1 });

export default mongoose.models.Notification || mongoose.model<INotification>("Notification", NotificationSchema);
