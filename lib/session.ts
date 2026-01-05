import { auth } from "@/lib/auth";
import { SafeUser } from "@/types";

/**
 * Get the current authenticated user from the session
 * Use this in Server Components and Server Actions
 */
export async function getCurrentUser(): Promise<SafeUser | null> {
  try {
    const session = await auth();

    if (!session?.user) {
      return null;
    }

    return {
      _id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role,
      avatar: session.user.avatar,
    } as SafeUser;
  } catch (error) {
    console.error("Error getting current user:", error);
    return null;
  }
}

/**
 * Require authentication - throws error if not authenticated
 */
export async function requireAuth(): Promise<SafeUser> {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("Unauthorized - Please sign in");
  }

  return user;
}
