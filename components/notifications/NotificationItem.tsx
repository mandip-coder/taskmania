"use client";

import { formatDistanceToNow } from "date-fns";
import { Bell, FileText, MessageSquare, UserPlus } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface NotificationItemProps {
  notification: any;
  onRead: (id: string, url: string) => void;
}

export function NotificationItem({ notification, onRead }: NotificationItemProps) {
  const getIcon = () => {
    switch (notification.type) {
      case "TASK_ASSIGNED":
      case "TASK_UPDATED":
        return <FileText className="h-4 w-4 text-blue-500" />;
      case "comment:added":
      case "COMMENT_ADDED":
        return <MessageSquare className="h-4 w-4 text-green-500" />;
      case "PROJECT_INVITE":
      case "MEMBER_ADDED":
        return <UserPlus className="h-4 w-4 text-purple-500" />;
      default:
        return <Bell className="h-4 w-4 text-gray-500" />;
    }
  };

  const handleClick = () => {
    onRead(notification._id, notification.actionUrl);
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        "flex gap-3 p-3 hover:bg-muted/50 cursor-pointer transition-colors border-b last:border-0",
        !notification.isRead && "bg-blue-50/50 dark:bg-blue-900/10"
      )}
    >
      <div className="mt-1 flex-shrink-0">{getIcon()}</div>
      <div className="flex-1 space-y-1">
        <p className={cn("text-sm font-medium leading-none", !notification.isRead && "font-semibold")}>
          {notification.title}
        </p>
        <p className="text-xs text-muted-foreground line-clamp-2">
          {notification.message}
        </p>
        <p className="text-[10px] text-muted-foreground">
          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
        </p>
      </div>
      {!notification.isRead && (
        <div className="flex-shrink-0 self-center">
          <div className="h-2 w-2 rounded-full bg-blue-500 ring-2 ring-blue-100 dark:ring-blue-900" />
        </div>
      )}
    </div>
  );
}
