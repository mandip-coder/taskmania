import { AlertCircle, CheckCircle2, Clock, Flag, CheckSquare, Tag, Layout } from "lucide-react";

interface TaskCardProps {
  task: any;
  onClick?: () => void;
}

export function TaskCard({ task, onClick }: TaskCardProps) {
  const priorityColors = {
    urgent: "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400",
    high: "bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400",
    medium: "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400",
    low: "bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400",
  };

  const priorityIcons = {
    urgent: AlertCircle,
    high: Flag,
    medium: Clock,
    low: CheckCircle2,
  };

  const PriorityIcon = priorityIcons[task.priority as keyof typeof priorityIcons] || Clock;

  // Calculate subtask progress
  const completedSubtasks = task.subtasks?.filter((s: any) => s.completed).length || 0;
  const totalSubtasks = task.subtasks?.length || 0;

  return (
    <div
      onClick={onClick}
      className="bg-background border rounded-md p-3 hover:shadow-md transition-all cursor-pointer group space-y-3"
    >
      {/* Labels row */}
      {task.labels && task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.labels.map((label: string, index: number) => (
            <div key={index} className="h-1.5 w-8 rounded-full bg-primary/40" title={label} />
          ))}
        </div>
      )}

      <div>
        <h4 className="font-medium text-sm mb-1 group-hover:text-primary transition-colors">
          {task.title}
        </h4>
        {task.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {task.description}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t mt-2">
        <div className="flex items-center gap-2">
          {/* Priority Badge */}
          <span
            className={`text-xs px-1.5 py-0.5 rounded flex items-center gap-1 ${priorityColors[task.priority as keyof typeof priorityColors]
              }`}
          >
            <PriorityIcon className="h-3 w-3" />
            {/* Shorten priority names for compact cards */}
            {task.priority === "urgent" ? "Urg" : task.priority === "medium" ? "Med" : task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
          </span>

          {/* Points Badge */}
          {task.estimates?.points > 0 && (
            <span className="text-xs px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground flex items-center gap-1">
              <Layout className="h-3 w-3" />
              {task.estimates.points}
            </span>
          )}
        </div>

        {/* Subtask Progress */}
        {totalSubtasks > 0 && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground" title={`${completedSubtasks}/${totalSubtasks} subtasks`}>
            <CheckSquare className="h-3 w-3" />
            <span>{completedSubtasks}/{totalSubtasks}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        {task.dueDate && (
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </div>
        )}

        {task.assignee && (
          <div
            className="h-5 w-5 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-[10px] font-medium ml-auto"
            title={task.assignee.name}
          >
            {task.assignee.name?.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
    </div>
  );
}
