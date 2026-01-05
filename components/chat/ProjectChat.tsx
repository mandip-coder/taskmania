
"use client";

import { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Loader2, Minus } from "lucide-react";
import { useSocket, useProjectSocket } from "@/hooks/useSocket";
import { sendMessage, getMessages, markMessagesAsRead, getUnreadCount } from "@/actions/chat";
import { UserAvatar } from "@/components/common/UserAvatar";
import { format } from "date-fns";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { useDebounce } from "@/hooks/useDebounce";

interface ProjectChatProps {
  projectId: string;
  projectName: string;
}

export function ProjectChat({ projectId, projectName }: ProjectChatProps) {
  const { data: session } = useSession();
  const { socket } = useProjectSocket(projectId);
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Initial fetch for unread count
    getUnreadCount(projectId).then((res) => {
      if (res.success) setUnreadCount(res.count);
    });
  }, [projectId]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      loadMessages();
      markMessagesAsRead(projectId);
      setUnreadCount(0);
    }
  }, [isOpen, isMinimized]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isMinimized, typingUsers]);

  // Handle typing emissions
  const handleTyping = () => {
    if (!socket) return;
    socket.emit("user:typing", { projectId, userName: session?.user?.name });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("user:stop_typing", { projectId, userName: session?.user?.name });
    }, 2000);
  };

  // Listen for socket events
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (data: any) => {
      if (data.projectId === projectId) {
        setMessages((prev) => {
          // Prevent duplicates if message already exists
          if (prev.some((msg) => msg._id === data.message._id)) {
            return prev;
          }
          return [...prev, data.message];
        });

        // Handle unread count if chat is closed or minimized
        if (!isOpen || isMinimized) {
          setUnreadCount((prev) => prev + 1);
        } else {
          // If open, mark as read immediately (conceptually)
          markMessagesAsRead(projectId);
        }
      }
    };

    const handleUserTyping = (data: any) => {
      if (data.projectId === projectId && data.userName !== session?.user?.name) {
        setTypingUsers((prev) => {
          const newSet = new Set(prev);
          newSet.add(data.userName);
          return newSet;
        });
      }
    };

    const handleUserStopTyping = (data: any) => {
      if (data.projectId === projectId) {
        setTypingUsers((prev) => {
          const newSet = new Set(prev);
          newSet.delete(data.userName);
          return newSet;
        });
      }
    };

    socket.on("chat:message", handleNewMessage);
    socket.on("user:typing", handleUserTyping);
    socket.on("user:stop_typing", handleUserStopTyping);

    return () => {
      socket.off("chat:message", handleNewMessage);
      socket.off("user:typing", handleUserTyping);
      socket.off("user:stop_typing", handleUserStopTyping);
    };
  }, [socket, projectId, isOpen, isMinimized, session?.user?.name]);

  const loadMessages = async () => {
    setIsLoading(true);
    const result = await getMessages(projectId);
    if (result.success && result.data) {
      setMessages(result.data);
    }
    setIsLoading(false);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const tempId = Date.now().toString();
    const messageContent = newMessage;
    setNewMessage("");

    // Clear typing status immediately
    if (socket && typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      socket.emit("user:stop_typing", { projectId, userName: session?.user?.name });
    }

    // Optimistic update
    const optimisticMessage = {
      _id: tempId,
      content: messageContent,
      sender: {
        _id: session?.user?.id,
        name: session?.user?.name,
        avatar: session?.user?.image,
      },
      createdAt: new Date().toISOString(),
      pending: true,
    };

    setMessages((prev) => [...prev, optimisticMessage]);

    try {
      const result = await sendMessage({ projectId, content: messageContent });

      if (result.success) {
        // Update the optimistic message with the real one
        setMessages((prev) =>
          prev.map((msg) => msg._id === tempId ? result.data : msg)
        );

        // Emit to others
        socket?.emit("chat:message", {
          projectId,
          message: result.data
        });
      } else {
        toast.error("Failed to send message");
        // Remove optimistic message on failure
        setMessages((prev) => prev.filter((msg) => msg._id !== tempId));
        setNewMessage(messageContent); // Restore content
      }
    } catch (error) {
      toast.error("An error occurred");
      setMessages((prev) => prev.filter((msg) => msg._id !== tempId));
    }
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsOpen(true)}
          className="h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:bg-primary/90 transition-all relative"
        >
          <MessageSquare className="h-6 w-6" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-background animate-pulse">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className={`fixed bottom-6 right-6 bg-card border shadow-2xl rounded-lg flex flex-col transition-all duration-300 z-50 ${isMinimized ? "h-14 w-72" : "h-[500px] w-80 sm:w-96"} `}>
      {/* Header */}
      <div
        className="flex items-center justify-between p-3 border-b bg-primary text-primary-foreground rounded-t-lg cursor-pointer"
        onClick={() => setIsMinimized(!isMinimized)}
      >
        <div className="flex items-center gap-2 font-medium">
          <MessageSquare className="h-4 w-4" />
          <span className="truncate max-w-[150px]">{projectName} Chat</span>
          {unreadCount > 0 && isMinimized && (
            <span className="bg-destructive text-destructive-foreground text-xs px-1.5 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }}
            className="p-1 hover:bg-primary-foreground/20 rounded"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}
            className="p-1 hover:bg-primary-foreground/20 rounded"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/30">
            {isLoading && messages.length === 0 ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                <p>No messages yet.</p>
                <p>Start the conversation!</p>
              </div>
            ) : (
              messages.map((msg, index) => {
                const isMe = msg.sender._id === session?.user?.id;
                const showAvatar = index === 0 || messages[index - 1].sender._id !== msg.sender._id;

                return (
                  <div key={msg._id} className={`flex gap-2 ${isMe ? "flex-row-reverse" : "flex-row"} `}>
                    <div className={`flex-shrink-0 w-8 ${!showAvatar ? "opacity-0" : ""} `}>
                      <UserAvatar name={msg.sender.name} avatar={msg.sender.avatar} />
                    </div>
                    <div className={`flex flex-col max-w-[75%] ${isMe ? "items-end" : "items-start"} `}>
                      {showAvatar && !isMe && (
                        <span className="text-xs text-muted-foreground ml-1 mb-1">{msg.sender.name}</span>
                      )}
                      <div
                        className={`px-3 py-2 rounded-lg text-sm ${isMe
                          ? "bg-primary text-primary-foreground rounded-br-none"
                          : "bg-muted border rounded-bl-none"
                          } ${msg.pending ? "opacity-70" : ""} `}
                      >
                        {msg.content}
                      </div>
                      <span className="text-[10px] text-muted-foreground mt-1 px-1">
                        {format(new Date(msg.createdAt), "h:mm a")}
                      </span>
                    </div>
                  </div>
                );
              })
            )}

            {/* Typing Indicator */}
            {typingUsers.size > 0 && (
              <div className="flex gap-2">
                <div className="w-8" />
                <div className="bg-muted px-3 py-2 rounded-lg rounded-bl-none text-xs text-muted-foreground italic flex items-center gap-1">
                  <span className="animate-pulse">●</span>
                  <span className="animate-pulse delay-75">●</span>
                  <span className="animate-pulse delay-150">●</span>
                  {Array.from(typingUsers).join(", ")} is typing...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSendMessage} className="p-3 border-t bg-card rounded-b-lg">
            <div className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => {
                  setNewMessage(e.target.value);
                  handleTyping();
                }}
                placeholder="Type a message..."
                className="flex-1 px-3 py-2 text-sm border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="p-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 transition-colors"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
