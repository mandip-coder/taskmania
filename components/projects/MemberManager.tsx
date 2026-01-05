'use client'
import { useState, useEffect } from "react";
import { assignMember, removeMember } from "@/actions/projects";
import { searchUsers } from "@/actions/users";
import { UserAvatar } from "@/components/common/UserAvatar";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Plus, X, Loader2, Search, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useDebounce } from "@/hooks/useDebounce"; // Ensure this hook exists or implement debounce manually
import { useProjectSocket } from "@/hooks/useSocket";

interface MemberManagerProps {
  projectId: string;
  members: any[];
  ownerId: string;
  currentUserId: string;
  canManage: boolean;
}

export function MemberManager({
  projectId,
  members,
  ownerId,
  currentUserId,
  canManage,
}: MemberManagerProps) {
  const router = useRouter();
  const { socket } = useProjectSocket(projectId);
  const [isLoading, setIsLoading] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<any | null>(null);

  // Listen for real-time updates
  useEffect(() => {
    if (!socket) return;

    const handleMemberUpdate = () => {
      router.refresh();
    };

    socket.on("member:added", handleMemberUpdate);
    socket.on("member:removed", handleMemberUpdate);

    return () => {
      socket.off("member:added", handleMemberUpdate);
      socket.off("member:removed", handleMemberUpdate);
    };
  }, [socket, router]);

  // Add Member State
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Debounced search query
  const debouncedQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    const performSearch = async () => {
      if (!debouncedQuery || debouncedQuery.length < 2) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      const result = await searchUsers(debouncedQuery);
      if (result.success && result.users) {
        // Filter out existing members
        const existingIds = new Set(members.map(m => m._id));
        const filtered = result.users.filter((u: any) => !existingIds.has(u.id));
        setSearchResults(filtered);
      }
      setIsSearching(false);
    };

    performSearch();
  }, [debouncedQuery, members]);

  const handleAddMember = async (userId: string) => {
    setIsLoading(true);
    try {
      const result = await assignMember(projectId, userId);
      if (result.success) {
        toast.success("Member added successfully");
        socket?.emit("member:added", { projectId, memberId: userId });
        router.refresh();
        setShowAddDialog(false);
        setSearchQuery("");
        setSearchResults([]);
      } else {
        toast.error(result.error || "Failed to add member");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveMember = async () => {
    if (!memberToRemove) return;

    setIsLoading(true);
    try {
      const result = await removeMember(projectId, memberToRemove._id);
      if (result.success) {
        toast.success("Member removed");
        socket?.emit("member:removed", { projectId, memberId: memberToRemove._id });
        router.refresh();
        setMemberToRemove(null);
      } else {
        toast.error(result.error || "Failed to remove member");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Team Members</h3>
        {canManage && (
          <button
            onClick={() => setShowAddDialog(true)}
            className="text-sm text-primary hover:underline flex items-center gap-1"
          >
            <Plus className="h-4 w-4" />
            Add Member
          </button>
        )}
      </div>

      <div className="space-y-2">
        {members.map((member: any) => {
          const isOwner = member._id === ownerId;
          const isCurrentUser = member._id === currentUserId;

          return (
            <div
              key={member._id}
              className="flex items-center justify-between p-3 rounded-md border bg-card hover:bg-accent/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <UserAvatar name={member.name} avatar={member.avatar} />
                <div>
                  <p className="font-medium text-sm">
                    {member.name}
                    {isOwner && (
                      <span className="ml-2 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                        Owner
                      </span>
                    )}
                    {isCurrentUser && !isOwner && (
                      <span className="ml-2 text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                        You
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">{member.email}</p>
                </div>
              </div>

              {canManage && !isOwner && (
                <button
                  onClick={() => setMemberToRemove(member)}
                  disabled={isLoading}
                  className="p-1 hover:bg-destructive/10 text-destructive rounded-md transition-colors"
                  title="Remove member"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        isOpen={!!memberToRemove}
        title="Remove Member"
        description={`Are you sure you want to remove ${memberToRemove?.name} from this project?`}
        confirmLabel="Remove"
        variant="destructive"
        onConfirm={handleRemoveMember}
        onCancel={() => setMemberToRemove(null)}
      />

      {/* Add Member Dialog */}
      {showAddDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-card rounded-lg shadow-lg max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Add New Member</h3>
              <button
                onClick={() => setShowAddDialog(false)}
                className="p-1 hover:bg-accent rounded-md"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                  autoFocus
                />
              </div>

              <div className="max-h-[300px] overflow-y-auto space-y-1">
                {isSearching && (
                  <div className="flex justify-center p-4">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                )}

                {!isSearching && searchQuery.length >= 2 && searchResults.length === 0 && (
                  <p className="text-center text-sm text-muted-foreground p-4">
                    No users found
                  </p>
                )}

                {!isSearching && searchQuery.length < 2 && (
                  <p className="text-center text-sm text-muted-foreground p-4">
                    Type at least 2 characters to search
                  </p>
                )}

                {searchResults.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-3 rounded-md hover:bg-accent cursor-pointer group"
                    onClick={() => handleAddMember(user.id)}
                  >
                    <div className="flex items-center gap-3">
                      <UserAvatar name={user.name} avatar={user.avatar} />
                      <div>
                        <p className="font-medium text-sm">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <UserPlus className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
