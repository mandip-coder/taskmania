"use client";

import { useEffect, useState } from "react";
import { useProjectSocket } from "@/hooks/useSocket";
import { TaskCard } from "./TaskCard";
import { TaskForm } from "./TaskForm";
import { TaskDetailModal } from "./TaskDetailModal";
import { Plus } from "lucide-react";
import { updateTask } from "@/actions/tasks";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface KanbanBoardProps {
  tasks: any[];
  projectId: string;
  members?: any[];
}

const columns = [
  { id: "todo", title: "To Do", color: "border-gray-300" },
  { id: "in_progress", title: "In Progress", color: "border-blue-300" },
  { id: "review", title: "Review", color: "border-orange-300" },
  { id: "done", title: "Done", color: "border-green-300" },
];

export function KanbanBoard({ tasks, projectId, members }: KanbanBoardProps) {
  const router = useRouter();
  const { socket } = useProjectSocket(projectId);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [selectedColumn, setSelectedColumn] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<any | null>(null);

  // Listen for real-time task updates
  useEffect(() => {
    if (!socket) return;

    const handleTaskUpdate = (data: any) => {
      // refresh for any task change in this project
      router.refresh();
    };

    socket.on("task:created", handleTaskUpdate);
    socket.on("task:updated", handleTaskUpdate);
    socket.on("task:deleted", handleTaskUpdate);
    socket.on("task:moved", handleTaskUpdate);

    return () => {
      socket.off("task:created", handleTaskUpdate);
      socket.off("task:updated", handleTaskUpdate);
      socket.off("task:deleted", handleTaskUpdate);
      socket.off("task:moved", handleTaskUpdate);
    };
  }, [socket, router]);

  const tasksByStatus = {
    todo: tasks.filter((t) => t.status === "todo"),
    in_progress: tasks.filter((t) => t.status === "in_progress"),
    review: tasks.filter((t) => t.status === "review"),
    done: tasks.filter((t) => t.status === "done"),
  };

  const handleTaskMove = async (taskId: string, newStatus: string) => {
    try {
      const result = await updateTask(taskId, { status: newStatus as any });
      if (result.success) {
        toast.success("Task moved successfully");
        socket?.emit("task:moved", {
          projectId,
          taskId,
          status: newStatus
        });

        // Dispatch notification if returned
        if (result.notification) {
          socket?.emit("notification:dispatch", {
            recipientId: result.notification.recipient,
            notification: result.notification
          });
        }

        router.refresh();
      } else {
        toast.error(result.error || "Failed to move task");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map((column) => (
          <div key={column.id} className="bg-card border rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold flex items-center gap-2">
                <span>{column.title}</span>
                <span className="text-xs bg-muted px-2 py-1 rounded-full">
                  {tasksByStatus[column.id as keyof typeof tasksByStatus].length}
                </span>
              </h3>
              <button
                onClick={() => {
                  setSelectedColumn(column.id);
                  setShowTaskForm(true);
                }}
                className="p-1 hover:bg-accent rounded-md transition-colors"
                title="Add task"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 min-h-[200px]">
              {tasksByStatus[column.id as keyof typeof tasksByStatus].map(
                (task: any) => (
                  <div
                    key={task._id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("taskId", task._id);
                      e.dataTransfer.setData("fromStatus", task.status);
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const taskId = e.dataTransfer.getData("taskId");
                      const fromStatus = e.dataTransfer.getData("fromStatus");
                      if (fromStatus !== column.id && taskId) {
                        handleTaskMove(taskId, column.id);
                      }
                    }}
                  >
                    <TaskCard
                      task={task}
                      onClick={() => setSelectedTask(task)}
                    />
                  </div>
                )
              )}

              {tasksByStatus[column.id as keyof typeof tasksByStatus].length ===
                0 && (
                  <div
                    className="border-2 border-dashed rounded-md p-8 text-center text-muted-foreground"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const taskId = e.dataTransfer.getData("taskId");
                      const fromStatus = e.dataTransfer.getData("fromStatus");
                      if (fromStatus !== column.id && taskId) {
                        handleTaskMove(taskId, column.id);
                      }
                    }}
                  >
                    <p className="text-sm">Drop tasks here</p>
                  </div>
                )}
            </div>
          </div>
        ))}
      </div>

      {showTaskForm && (
        <TaskForm
          projectId={projectId}
          onClose={() => {
            setShowTaskForm(false);
            setSelectedColumn(null);
          }}
          members={members}
        />
      )}

      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          members={members}
        />
      )}
    </>
  );
}
