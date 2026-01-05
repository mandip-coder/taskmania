import { auth } from "@/lib/auth";
import { getProjects } from "@/actions/projects";
import { getTasks } from "@/actions/tasks";
import Link from "next/link";
import { FolderKanban, CheckSquare, Users, TrendingUp } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  const projectsResult = await getProjects();
  const projects = projectsResult.success ? projectsResult.data : [];

  // Get tasks from all projects
  let allTasks: any[] = [];
  if (projects && projects.length > 0) {
    for (const project of projects) {
      const tasksResult = await getTasks(project._id.toString());
      if (tasksResult.success && tasksResult.data) {
        allTasks = [...allTasks, ...tasksResult.data];
      }
    }
  }

  const myTasks = allTasks.filter(
    (task) => task.assignee?._id === session?.user?.id
  );

  const stats = [
    {
      name: "Total Projects",
      value: projects?.length || 0,
      icon: FolderKanban,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      name: "My Tasks",
      value: myTasks.length,
      icon: CheckSquare,
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-100 dark:bg-green-900/20",
    },
    {
      name: "In Progress",
      value: myTasks.filter((t) => t.status === "in_progress").length,
      icon: TrendingUp,
      color: "text-orange-600 dark:text-orange-400",
      bgColor: "bg-orange-100 dark:bg-orange-900/20",
    },
    {
      name: "Completed",
      value: myTasks.filter((t) => t.status === "done").length,
      icon: CheckSquare,
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-100 dark:bg-purple-900/20",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Overview of your projects and tasks
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.name}
            className="bg-card border rounded-lg p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.name}</p>
                <p className="text-3xl font-bold mt-2">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Projects */}
      <div className="bg-card border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Recent Projects</h2>
          <Link
            href="/projects"
            className="text-sm text-primary hover:underline"
          >
            View all
          </Link>
        </div>

        {projects && projects.length > 0 ? (
          <div className="space-y-3">
            {projects.slice(0, 5).map((project: any) => (
              <Link
                key={project._id}
                href={`/projects/${project._id}`}
                className="flex items-center justify-between p-3 rounded-md hover:bg-accent transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                    <FolderKanban className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{project.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {project.members?.length || 0} members
                    </p>
                  </div>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${project.status === "active"
                      ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                      : "bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400"
                    }`}
                >
                  {project.status}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <FolderKanban className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No projects yet</p>
            <Link
              href="/projects"
              className="text-primary hover:underline text-sm mt-2 inline-block"
            >
              Create your first project
            </Link>
          </div>
        )}
      </div>

      {/* My Tasks */}
      <div className="bg-card border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">My Tasks</h2>
          <Link href="/tasks" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </div>

        {myTasks.length > 0 ? (
          <div className="space-y-3">
            {myTasks.slice(0, 5).map((task: any) => (
              <div
                key={task._id}
                className="flex items-center justify-between p-3 rounded-md hover:bg-accent transition-colors"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={task.status === "done"}
                    readOnly
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <div>
                    <p className="font-medium">{task.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {task.priority} priority
                    </p>
                  </div>
                </div>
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
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <CheckSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No tasks assigned to you</p>
          </div>
        )}
      </div>
    </div>
  );
}
