"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { type UserRole, USER_ROLES } from "@/lib/constants";
import { Loader2 } from "lucide-react";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  fallback?: React.ReactNode;
}

export function RoleGuard({
  children,
  allowedRoles = [USER_ROLES.ADMIN],
  fallback
}: RoleGuardProps) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      // Optional: redirect to login if not authenticated
      // router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!session?.user) {
    return fallback || null;
  }

  const userRole = session.user.role as UserRole;

  if (!allowedRoles.includes(userRole)) {
    return fallback || (
      <div className="flex flex-col items-center justify-center p-8 text-center border border-dashed rounded-lg bg-muted/50">
        <h3 className="text-lg font-semibold text-destructive mb-2">Access Denied</h3>
        <p className="text-muted-foreground">
          You do not have permission to view this content.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
