import { useState } from "react";
import { addComment } from "@/actions/comments";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Loader2, Send } from "lucide-react";
import { useSocket } from "@/hooks/useSocket";

interface CommentFormProps {
  taskId: string;
  projectId: string;
}

export function CommentForm({ taskId, projectId }: CommentFormProps) {
  const router = useRouter();
  const { socket } = useSocket();
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) {
      toast.error("Please enter a comment");
      return;
    }

    setIsLoading(true);
    try {
      const result = await addComment({ task: taskId, content });

      if (result.success) {
        toast.success("Comment added");
        socket?.emit("comment:added", {
          projectId,
          taskId,
          comment: result.data
        });
        setContent("");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to add comment");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Add a comment..."
        className="flex-1 px-3 py-2 border rounded-md bg-background"
        disabled={isLoading}
      />
      <button
        type="submit"
        disabled={isLoading || !content.trim()}
        className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
      </button>
    </form>
  );
}
