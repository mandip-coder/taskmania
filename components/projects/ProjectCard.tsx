import Link from "next/link";
import { FolderKanban, Users, Calendar } from "lucide-react";
import { format } from "date-fns";

interface ProjectCardProps {
  project: any;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link
      href={`/projects/${project._id}`}
      className="block bg-card border rounded-lg p-6 hover:shadow-md transition-all hover:border-primary/50"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
            <FolderKanban className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">{project.name}</h3>
            <span
              className={`text-xs px-2 py-1 rounded-full inline-block mt-1 ${project.status === "active"
                  ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                  : project.status === "completed"
                    ? "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                    : "bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400"
                }`}
            >
              {project.status}
            </span>
          </div>
        </div>
      </div>

      {project.description && (
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {project.description}
        </p>
      )}

      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Users className="h-4 w-4" />
          <span>{project.members?.length || 0} members</span>
        </div>
        <div className="flex items-center gap-1">
          <Calendar className="h-4 w-4" />
          <span>{format(new Date(project.createdAt), "MMM d, yyyy")}</span>
        </div>
      </div>
    </Link>
  );
}
