import { format } from "date-fns";
import { Activity } from "lucide-react";

interface ActivityFeedProps {
  activities: any[];
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  if (activities.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Activity className="h-12 w-12 mx-auto mb-3 opacity-50" />
        <p>No activity yet</p>
      </div>
    );
  }

  const getActivityMessage = (activity: any) => {
    const userName = activity.user?.name || "Someone";

    switch (activity.action) {
      case "project_created":
        return `${userName} created the project`;
      case "project_updated":
        return `${userName} updated the project`;
      case "member_added":
        return `${userName} added ${activity.metadata?.addedUser || "a member"}`;
      case "member_removed":
        return `${userName} removed ${activity.metadata?.removedUser || "a member"}`;
      case "task_created":
        return `${userName} created task "${activity.metadata?.taskTitle}"`;
      case "task_updated":
        return `${userName} updated task "${activity.metadata?.taskTitle}"`;
      case "task_deleted":
        return `${userName} deleted task "${activity.metadata?.taskTitle}"`;
      case "task_status_changed":
        return `${userName} moved "${activity.metadata?.taskTitle}" from ${activity.metadata?.oldStatus} to ${activity.metadata?.newStatus}`;
      case "comment_added":
        return `${userName} added a comment`;
      default:
        return `${userName} performed an action`;
    }
  };

  return (
    <div className="space-y-3">
      {activities.map((activity: any) => (
        <div
          key={activity._id}
          className="flex gap-3 p-3 rounded-md hover:bg-accent/50 transition-colors"
        >
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Activity className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm">{getActivityMessage(activity)}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {format(new Date(activity.createdAt), "MMM d, yyyy 'at' h:mm a")}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
