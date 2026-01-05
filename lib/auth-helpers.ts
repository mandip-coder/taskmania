import { auth } from "@/lib/auth";
import { USER_ROLES, type UserRole } from "@/lib/constants";

/**
 * Get the current session or throw an error if not authenticated
 */
export async function requireAuth() {
  const session = await auth();

  if (!session || !session.user) {
    throw new Error("Authentication required");
  }

  return session;
}

/**
 * Check if the current user has a specific role
 */
export async function requireRole(requiredRole: UserRole) {
  const session = await requireAuth();

  if (session.user.role !== requiredRole) {
    throw new Error(`Unauthorized: ${requiredRole} role required`);
  }

  return session;
}

/**
 * Check if the current user is an admin
 */
export async function requireAdmin() {
  return requireRole(USER_ROLES.ADMIN);
}

/**
 * Check if a session belongs to an admin user
 */
export function isAdmin(session: any): boolean {
  return session?.user?.role === USER_ROLES.ADMIN;
}

/**
 * Check if a session belongs to a project manager or admin
 */
export function canManageProjects(session: any): boolean {
  return (
    session?.user?.role === USER_ROLES.ADMIN ||
    session?.user?.role === USER_ROLES.PROJECT_MANAGER
  );
}

/**
 * Check if the current user can manage users (admin only)
 */
export async function canManageUsers() {
  const session = await auth();
  return isAdmin(session);
}

/**
 * Check if user has any of the specified roles
 */
export function hasAnyRole(session: any, roles: UserRole[]): boolean {
  return roles.includes(session?.user?.role);
}
