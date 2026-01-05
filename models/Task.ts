import mongoose, { Schema, Document, Model } from "mongoose";
import { TASK_PRIORITY, TASK_STATUS, TaskPriority, TaskStatus } from "@/lib/constants";

export interface ITask extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  project: mongoose.Types.ObjectId;
  assignee?: mongoose.Types.ObjectId;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: Date;
  // New Fields
  subtasks: { title: string; completed: boolean; _id?: mongoose.Types.ObjectId }[];
  labels: string[];
  estimates?: {
    points?: number;
    timeEst?: number;
    timeSpent?: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

// Subtask Schema
const SubtaskSchema = new Schema({
  title: { type: String, required: true, trim: true },
  completed: { type: Boolean, default: false },
});

const TaskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      maxlength: [200, "Task title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      trim: true,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "Project is required"],
    },
    assignee: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    priority: {
      type: String,
      enum: Object.values(TASK_PRIORITY),
      default: TASK_PRIORITY.MEDIUM,
    },
    status: {
      type: String,
      enum: Object.values(TASK_STATUS),
      default: TASK_STATUS.TODO,
    },
    dueDate: {
      type: Date,
    },
    // New Fields
    subtasks: [SubtaskSchema],
    labels: [{
      type: String,
      trim: true,
    }],
    estimates: {
      points: { type: Number, min: 0 },
      timeEst: { type: Number, min: 0 }, // In minutes
      timeSpent: { type: Number, min: 0 }, // In minutes
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for Kanban board queries
TaskSchema.index({ project: 1, status: 1 });
TaskSchema.index({ assignee: 1 });
TaskSchema.index({ dueDate: 1 });
TaskSchema.index({ priority: 1 });
TaskSchema.index({ labels: 1 });

const Task: Model<ITask> =
  mongoose.models.Task || mongoose.model<ITask>("Task", TaskSchema);

export default Task;
