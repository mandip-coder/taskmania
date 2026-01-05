"use client";

import { useState } from "react";
import { updateTask, deleteTask } from "@/actions/tasks";
import { getComments } from "@/actions/comments";
import { CommentForm } from "@/components/comments/CommentForm";
import { CommentList } from "@/components/comments/CommentList";
import { X, Loader2, Trash2, Calendar, User, Flag, CheckSquare, Tag, Clock, Check } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { useEffect } from "react";

interface TaskDetailModalProps {
  task: any;
  onClose: () => void;
  members?: any[];
}

import { useProjectSocket } from "@/hooks/useSocket";

export function TaskDetailModal({ task, onClose, members = [] }: TaskDetailModalProps) {
  const router = useRouter();
  const { socket } = useProjectSocket(task.project);
  const [isLoading, setIsLoading] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);

  useEffect(() => {
    loadComments();
  }, [task._id]);

  // Listen for real-time comments
  useEffect(() => {
    if (!socket) return;

    const handleCommentAdded = (data: any) => {
      if (data.taskId === task._id) {
        // Add new comment to the list immediately
        setComments((prev) => [...prev, data.comment]);
      }
    };

    socket.on("comment:added", handleCommentAdded);

    return () => {
      socket.off("comment:added", handleCommentAdded);
    };
  }, [socket, task._id]);

  const loadComments = async () => {
    setLoadingComments(true);
    const result = await getComments(task._id);
    if (result.success && result.data) {
      setComments(result.data);
    }
    setLoadingComments(false);
  };

  // ... rest of the component ...

  // Update CommentForm usage:
  <CommentForm taskId={task._id} projectId={task.project} />


  // Subtask Handlers
  const handleToggleSubtask = async (index: number) => {
    const newSubtasks = [...(task.subtasks || [])];
    newSubtasks[index].completed = !newSubtasks[index].completed;

    // Optimistic update locally if needed, but here we just call API
    await updateTaskFields({ subtasks: newSubtasks });
  };

  const handleAddSubtask = async (title: string) => {
    if (!title.trim()) return;
    const newSubtasks = [...(task.subtasks || []), { title, completed: false }];
    await updateTaskFields({ subtasks: newSubtasks });
  };

  const handleDeleteSubtask = async (index: number) => {
    const newSubtasks = [...(task.subtasks || [])];
    newSubtasks.splice(index, 1);
    await updateTaskFields({ subtasks: newSubtasks });
  };

  // Label Handlers
  const handleAddLabel = async (label: string) => {
    if (!label.trim() || task.labels?.includes(label)) return;
    const newLabels = [...(task.labels || []), label.trim()];
    await updateTaskFields({ labels: newLabels });
  };

  const handleRemoveLabel = async (label: string) => {
    const newLabels = task.labels?.filter((l: string) => l !== label) || [];
    await updateTaskFields({ labels: newLabels });
  };

  // Estimate Handlers
  const handleUpdateEstimates = async (field: string, value: number) => {
    const newEstimates = { ...(task.estimates || {}), [field]: value };
    await updateTaskFields({ estimates: newEstimates });
  };

  // Generic Update Helper
  const updateTaskFields = async (updates: any) => {
    try {
      const result = await updateTask(task._id, updates);
      if (result.success) {
        toast.success("Task updated");
        socket?.emit("task:updated", {
          projectId: task.project,
          taskId: task._id,
          updates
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
        toast.error("Failed to update task");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    setIsLoading(true);
    try {
      const result = await deleteTask(task._id);
      if (result.success) {
        toast.success("Task deleted");
        router.refresh();
        onClose();
      } else {
        toast.error(result.error || "Failed to delete task");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-card rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-card border-b p-4 flex items-center justify-between z-10">
          <h2 className="text-xl font-semibold">{task.title}</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDelete}
              disabled={isLoading}
              className="p-2 hover:bg-destructive/10 text-destructive rounded-md transition-colors"
              title="Delete task"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-accent rounded-md transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Task Details */}
          <div className="space-y-4">
            {task.description && (
              <div>
                <h3 className="text-sm font-medium mb-2">Description</h3>
                <p className="text-sm text-muted-foreground">{task.description}</p>
              </div>
            )}

            {/* Subtasks Section */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium flex items-center gap-2">
                  <CheckSquare className="h-4 w-4" />
                  Subtasks
                </h3>
                <span className="text-xs text-muted-foreground">
                  {task.subtasks?.filter((s: any) => s.completed).length || 0} / {task.subtasks?.length || 0}
                </span>
              </div>

              {/* Progress Bar */}
              {(task.subtasks?.length || 0) > 0 && (
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden mb-3">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${Math.round(((task.subtasks?.filter((s: any) => s.completed).length || 0) / (task.subtasks?.length || 1)) * 100)}%` }}
                  />
                </div>
              )}

              <div className="space-y-2 mb-3">
                {task.subtasks?.map((subtask: any, index: number) => (
                  <div key={index} className="flex items-center gap-2 group">
                    <button
                      onClick={() => handleToggleSubtask(index)}
                      className={`flex-shrink-0 h-4 w-4 rounded border flex items-center justify-center transition-colors ${subtask.completed
                        ? "bg-primary border-primary text-primary-foreground"
                        : "border-muted-foreground hover:border-primary"
                        }`}
                    >
                      {subtask.completed && <Check className="h-3 w-3" />}
                    </button>
                    <span className={`text-sm flex-1 ${subtask.completed ? "line-through text-muted-foreground" : ""}`}>
                      {subtask.title}
                    </span>
                    <button
                      onClick={() => handleDeleteSubtask(index)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-destructive/10 text-destructive rounded transition-all"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add a subtask..."
                  className="flex-1 text-sm px-2 py-1 border rounded bg-background"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleAddSubtask(e.currentTarget.value);
                      e.currentTarget.value = "";
                    }
                  }}
                />
              </div>
            </div>

            {/* Labels & Estimates Grid */}
            <div className="grid grid-cols-2 gap-4">
              {/* Labels */}
              <div>
                <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Labels
                </h3>
                <div className="flex flex-wrap gap-1 mb-2">
                  {task.labels?.map((label: string, index: number) => (
                    <span key={index} className="text-xs px-2 py-1 bg-accent rounded-full flex items-center gap-1">
                      {label}
                      <button onClick={() => handleRemoveLabel(label)} className="hover:text-destructive">
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    placeholder="+ Label"
                    className="text-xs px-2 py-1 bg-transparent border-none outline-none min-w-[60px]"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleAddLabel(e.currentTarget.value);
                        e.currentTarget.value = "";
                      }
                    }}
                  />
                </div>
              </div>

              {/* Estimates */}
              <div>
                <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Estimates
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Points:</span>
                    <input
                      type="number"
                      className="w-16 px-1 py-0.5 border rounded text-right bg-transparent"
                      defaultValue={task.estimates?.points || 0}
                      onBlur={(e) => {
                        const val = parseInt(e.target.value);
                        handleUpdateEstimates('points', isNaN(val) ? 0 : val);
                      }}
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Est (m):</span>
                    <input
                      type="number"
                      className="w-16 px-1 py-0.5 border rounded text-right bg-transparent"
                      defaultValue={task.estimates?.timeEst || 0}
                      onBlur={(e) => {
                        const val = parseInt(e.target.value);
                        handleUpdateEstimates('timeEst', isNaN(val) ? 0 : val);
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
            {loadingComments ? (
              <div className="text-center py-4">
                <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
              </div>
            ) : (
              <>
                <CommentList comments={comments} />
                <div className="mt-4">
                  <CommentForm taskId={task._id} projectId={task.project} />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
