"use client";

import { signOut } from "next-auth/react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { LogOut, User } from "lucide-react";
import { useSession } from "next-auth/react";

export function Header() {
  const { data: session } = useSession();

  return (
    <header className="border-b bg-card">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex-1">
          <h2 className="text-xl font-semibold">Welcome back!</h2>
          {session?.user && (
            <p className="text-sm text-muted-foreground">
              {session.user.name}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <NotificationCenter />

          <ThemeToggle />

          <div className="flex items-center gap-2 pl-3 border-l">
            <button
              className="flex items-center gap-2 p-2 rounded-md hover:bg-accent transition-colors"
              aria-label="User menu"
            >
              <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-medium">
                {session?.user?.name?.charAt(0).toUpperCase() || "U"}
              </div>
            </button>

            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="p-2 rounded-md hover:bg-destructive/10 text-destructive transition-colors"
              aria-label="Sign out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
