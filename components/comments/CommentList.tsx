import { format } from "date-fns";
import { MessageSquare } from "lucide-react";

interface CommentListProps {
  comments: any[];
}

export function CommentList({ comments }: CommentListProps) {
  if (comments.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
        <p>No comments yet</p>
        <p className="text-sm mt-1">Be the first to comment</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {comments.map((comment: any) => (
        <div key={comment._id} className="flex gap-3">
          <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-medium flex-shrink-0">
            {comment.author?.name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div className="flex-1">
            <div className="bg-muted rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-sm">
                  {comment.author?.name || "Unknown"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {format(new Date(comment.createdAt), "MMM d, yyyy 'at' h:mm a")}
                </span>
              </div>
              <p className="text-sm">{comment.content}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
