import { getProject } from "@/actions/projects";
import { getTasks } from "@/actions/tasks";
import { getActivityLogs } from "@/actions/activity";
import { auth } from "@/lib/auth";
import { notFound } from "next/navigation";
import { Users, Calendar, Settings } from "lucide-react";
import { format } from "date-fns";
import { KanbanBoard } from "@/components/tasks/KanbanBoard";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { MemberManager } from "@/components/projects/MemberManager";
import { ProjectChat } from "@/components/chat/ProjectChat";
import { ActivityFeed } from "@/components/activity/ActivityFeed";
import { canManageMembers } from "@/lib/permissions";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const projectResult = await getProject(id);

  if (!projectResult.success || !projectResult.data) {
    notFound();
  }

  const project = projectResult.data;
  const tasksResult = await getTasks(id);
  const tasks = tasksResult.success ? tasksResult.data : [];

  const activityResult = await getActivityLogs(id, 20);
  const activities = activityResult.success ? activityResult.data : [];

  const userCanManageMembers = session?.user ? canManageMembers(session.user as any, project) : false;

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Projects", href: "/projects" },
          { label: project.name },
        ]}
      />

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">{project.name}</h1>
          {project.description && (
            <p className="text-muted-foreground mt-2">
              {project.description}
            </p>
          )}
          <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>{project.members?.length || 0} members</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span>
                Created {format(new Date(project.createdAt), "MMM d, yyyy")}
              </span>
            </div>
            <span
              className={`px-2 py-1 rounded-full text-xs ${project.status === "active"
                ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                : "bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400"
                }`}
            >
              {project.status}
            </span>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <KanbanBoard
        tasks={tasks || []}
        projectId={id}
        members={project.members}
      />

      {/* Sidebar with Members and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        <div className="lg:col-span-2 bg-card border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Activity Timeline</h2>
          <ActivityFeed activities={activities || []} />
        </div>

        <div className="bg-card border rounded-lg p-6">
          <MemberManager
            projectId={id}
            members={project.members || []}
            ownerId={project.owner._id.toString()}
            currentUserId={session?.user?.id || ""}
            canManage={userCanManageMembers}
          />
        </div>
      </div>

      {/* Team Chat */}
      <ProjectChat projectId={id} projectName={project.name} />
    </div>
  );
}
