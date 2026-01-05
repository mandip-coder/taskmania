"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useProjectSocket } from "@/hooks/useSocket";
import { createTask } from "@/actions/tasks";
import { createTaskSchema, type CreateTaskInput } from "@/lib/validations/task";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { X, Loader2 } from "lucide-react";
import { TASK_PRIORITY, TASK_STATUS } from "@/lib/constants";

interface TaskFormProps {
  projectId: string;
  onClose: () => void;
  members?: any[];
}

export function TaskForm({ projectId, onClose, members = [] }: TaskFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateTaskInput>({
    resolver: zodResolver(createTaskSchema) as any, // Explicit cast to fix type mismatch
    defaultValues: {
      project: projectId,
      priority: TASK_PRIORITY.MEDIUM,
      status: TASK_STATUS.TODO,
    },
  });



  const { socket } = useProjectSocket(projectId);

  const onSubmit = async (data: CreateTaskInput) => {
    setIsLoading(true);
    try {
      const result = await createTask(data);

      if (result.success && result.data) {
        toast.success("Task created successfully!");

        // Emit socket event for real-time update
        if (socket) {
          socket.emit("task:created", {
            projectId,
            task: result.data
          });

          // If a notification was generated, dispatch it
          if (result.notification) {
            socket.emit("notification:dispatch", {
              recipientId: result.notification.recipient,
              notification: result.notification
            });
          }
        }

        router.refresh();
        onClose();
      } else {
        toast.error(result.error || "Failed to create task");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-card rounded-lg shadow-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Create New Task</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-accent rounded-md transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input type="hidden" {...register("project")} />

          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium">
              Task Title *
            </label>
            <input
              id="title"
              type="text"
              {...register("title")}
              className="w-full px-3 py-2 border rounded-md bg-background"
              placeholder="Implement user authentication"
              disabled={isLoading}
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description
            </label>
            <textarea
              id="description"
              {...register("description")}
              className="w-full px-3 py-2 border rounded-md bg-background min-h-[80px]"
              placeholder="Describe the task..."
              disabled={isLoading}
            />
            {errors.description && (
              <p className="text-sm text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="priority" className="text-sm font-medium">
                Priority
              </label>
              <select
                id="priority"
                {...register("priority")}
                className="w-full px-3 py-2 border rounded-md bg-background"
                disabled={isLoading}
              >
                <option value={TASK_PRIORITY.LOW}>Low</option>
                <option value={TASK_PRIORITY.MEDIUM}>Medium</option>
                <option value={TASK_PRIORITY.HIGH}>High</option>
                <option value={TASK_PRIORITY.URGENT}>Urgent</option>
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="status" className="text-sm font-medium">
                Status
              </label>
              <select
                id="status"
                {...register("status")}
                className="w-full px-3 py-2 border rounded-md bg-background"
                disabled={isLoading}
              >
                <option value={TASK_STATUS.TODO}>To Do</option>
                <option value={TASK_STATUS.IN_PROGRESS}>In Progress</option>
                <option value={TASK_STATUS.REVIEW}>Review</option>
                <option value={TASK_STATUS.DONE}>Done</option>
              </select>
            </div>
          </div>

          {members.length > 0 && (
            <div className="space-y-2">
              <label htmlFor="assignee" className="text-sm font-medium">
                Assign To
              </label>
              <select
                id="assignee"
                {...register("assignee")}
                className="w-full px-3 py-2 border rounded-md bg-background"
                disabled={isLoading}
              >
                <option value="">Unassigned</option>
                {members.map((member: any) => (
                  <option key={member._id} value={member._id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="dueDate" className="text-sm font-medium">
              Due Date
            </label>
            <input
              id="dueDate"
              type="date"
              {...register("dueDate")}
              className="w-full px-3 py-2 border rounded-md bg-background"
              disabled={isLoading}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border rounded-md hover:bg-accent transition-colors"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {isLoading ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
