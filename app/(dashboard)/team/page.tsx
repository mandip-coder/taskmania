import { auth } from "@/lib/auth";
import { Users as UsersIcon } from "lucide-react";

export default async function TeamPage() {
  const session = await auth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Team</h1>
        <p className="text-muted-foreground mt-1">
          Manage your team members and collaboration
        </p>
      </div>

      <div className="bg-card border rounded-lg p-12 text-center">
        <UsersIcon className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-semibold mb-2">Team Management</h3>
        <p className="text-muted-foreground max-w-md mx-auto">
          Team management features are coming soon. You can currently manage team members
          within individual projects.
        </p>
      </div>
    </div>
  );
}
