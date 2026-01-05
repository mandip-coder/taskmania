import { auth } from "@/lib/auth";
import { getProjects } from "@/actions/projects";
import { getTasks } from "@/actions/tasks";
import { CheckSquare, Clock, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";

export default async function MyTasksPage() {
  const session = await auth();
  const projectsResult = await getProjects();
  const projects = projectsResult.success ? projectsResult.data : [];

  // Get all tasks from all projects
  let allTasks: any[] = [];
  if (projects && projects.length > 0) {
    for (const project of projects) {
      const tasksResult = await getTasks(project._id.toString());
      if (tasksResult.success && tasksResult.data) {
        allTasks = [
          ...allTasks,
          ...tasksResult.data.map((task: any) => ({
            ...task,
            projectName: project.name,
            projectId: project._id,
          })),
        ];
      }
    }
  }

  // Filter tasks assigned to current user
  const myTasks = allTasks.filter(
    (task) => task.assignee?._id === session?.user?.id
  );

  const tasksByStatus = {
    todo: myTasks.filter((t) => t.status === "todo"),
    in_progress: myTasks.filter((t) => t.status === "in_progress"),
    review: myTasks.filter((t) => t.status === "review"),
    done: myTasks.filter((t) => t.status === "done"),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Tasks</h1>
        <p className="text-muted-foreground mt-1">
          All tasks assigned to you across projects
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">To Do</p>
              <p className="text-2xl font-bold mt-1">{tasksByStatus.todo.length}</p>
            </div>
            <div className="p-3 rounded-lg bg-gray-100 dark:bg-gray-900/20">
              <CheckSquare className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </div>
          </div>
        </div>

        <div className="bg-card border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">In Progress</p>
              <p className="text-2xl font-bold mt-1">{tasksByStatus.in_progress.length}</p>
            </div>
            <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20">
              <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-card border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">In Review</p>
              <p className="text-2xl font-bold mt-1">{tasksByStatus.review.length}</p>
            </div>
            <div className="p-3 rounded-lg bg-orange-100 dark:bg-orange-900/20">
              <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </div>

        <div className="bg-card border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="text-2xl font-bold mt-1">{tasksByStatus.done.length}</p>
            </div>
            <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20">
              <CheckSquare className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="bg-card border rounded-lg">
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">All Tasks</h2>

          {myTasks.length > 0 ? (
            <div className="space-y-3">
              {myTasks.map((task: any) => (
                <Link
                  key={task._id}
                  href={`/projects/${task.projectId}`}
                  className="flex items-center justify-between p-4 rounded-md border hover:bg-accent transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <input
                      type="checkbox"
                      checked={task.status === "done"}
                      readOnly
                      className="h-4 w-4 rounded"
                    />
                    <div className="flex-1">
                      <h3 className="font-medium">{task.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {task.projectName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${task.priority === "urgent"
                          ? "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
                          : task.priority === "high"
                            ? "bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400"
                            : task.priority === "medium"
                              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                              : "bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400"
                        }`}
                    >
                      {task.priority}
                    </span>

                    <span
                      className={`text-xs px-2 py-1 rounded-full ${task.status === "done"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                          : task.status === "in_progress"
                            ? "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                            : "bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400"
                        }`}
                    >
                      {task.status.replace("_", " ")}
                    </span>

                    {task.dueDate && (
                      <span className="text-xs text-muted-foreground">
                        Due {format(new Date(task.dueDate), "MMM d")}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <CheckSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No tasks assigned to you</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
