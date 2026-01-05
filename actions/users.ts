"use server";

import { requireAdmin, requireAuth } from "@/lib/auth-helpers";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import {
  createUserSchema,
  updateRoleSchema,
  deleteUserSchema,
  type CreateUserInput,
  type UpdateRoleInput,
  type DeleteUserInput,
} from "@/lib/validations/user";
import { USER_ROLES } from "@/lib/constants";

/**
 * Search users by name or email
 */
export async function searchUsers(query: string) {
  try {
    const session = await requireAuth();
    await connectDB();

    if (!query || query.length < 2) {
      return { success: true, users: [] };
    }

    const regex = new RegExp(query, "i");

    const users = await User.find({
      $or: [{ name: regex }, { email: regex }],
      _id: { $ne: session.user.id }, // Exclude current user
    })
      .select("name email avatar")
      .limit(10)
      .lean();

    return {
      success: true,
      users: users.map((user) => ({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      })),
    };
  } catch (error) {
    console.error("Search users error:", error);
    return { success: false, error: "Failed to search users" };
  }
}
export async function getAllUsersAction() {
  try {
    // Check if user is admin
    await requireAdmin();

    // Connect to database
    await connectDB();

    // Fetch all users (excluding password)
    const users = await User.find({})
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true,
      users: users.map((user) => ({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        createdAt: user.createdAt,
      })),
    };
  } catch (error: any) {
    console.error("Get all users error:", error);
    return {
      success: false,
      error: error.message || "Failed to fetch users",
    };
  }
}

/**
 * Create a new user (admin only)
 */
export async function createUserAction(data: CreateUserInput) {
  try {
    // Check if user is admin
    await requireAdmin();

    // Validate input
    const validatedFields = createUserSchema.safeParse(data);

    if (!validatedFields.success) {
      return {
        success: false,
        error: validatedFields.error.issues[0].message,
      };
    }

    const { name, email, password, role } = validatedFields.data;

    // Connect to database
    await connectDB();

    // Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return { success: false, error: "Email already registered" };
    }

    // Create new user
    const newUser = await User.create({
      name,
      email,
      password, // Will be hashed by the pre-save hook
      role,
    });

    return {
      success: true,
      message: "User created successfully",
      user: {
        id: newUser._id.toString(),
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    };
  } catch (error: any) {
    console.error("Create user error:", error);
    return {
      success: false,
      error: error.message || "Failed to create user",
    };
  }
}

/**
 * Update user's role (admin only)
 */
export async function updateUserRoleAction(data: UpdateRoleInput) {
  try {
    // Check if user is admin
    const session = await requireAdmin();

    // Validate input
    const validatedFields = updateRoleSchema.safeParse(data);

    if (!validatedFields.success) {
      return {
        success: false,
        error: validatedFields.error.issues[0].message,
      };
    }

    const { userId, role } = validatedFields.data;

    // Prevent admin from changing their own role
    if (session.user.id === userId) {
      return {
        success: false,
        error: "You cannot change your own role",
      };
    }

    // Connect to database
    await connectDB();

    // Update user role
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return { success: false, error: "User not found" };
    }

    return {
      success: true,
      message: "User role updated successfully",
      user: {
        id: updatedUser._id.toString(),
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      },
    };
  } catch (error: any) {
    console.error("Update user role error:", error);
    return {
      success: false,
      error: error.message || "Failed to update user role",
    };
  }
}

/**
 * Delete a user (admin only)
 */
export async function deleteUserAction(data: DeleteUserInput) {
  try {
    // Check if user is admin
    const session = await requireAdmin();

    // Validate input
    const validatedFields = deleteUserSchema.safeParse(data);

    if (!validatedFields.success) {
      return {
        success: false,
        error: validatedFields.error.issues[0].message,
      };
    }

    const { userId } = validatedFields.data;

    // Prevent admin from deleting themselves
    if (session.user.id === userId) {
      return {
        success: false,
        error: "You cannot delete your own account",
      };
    }

    // Connect to database
    await connectDB();

    // Check if user exists and get their role
    const userToDelete = await User.findById(userId);

    if (!userToDelete) {
      return { success: false, error: "User not found" };
    }

    // Prevent deleting the last admin
    if (userToDelete.role === USER_ROLES.ADMIN) {
      const adminCount = await User.countDocuments({ role: USER_ROLES.ADMIN });
      if (adminCount <= 1) {
        return {
          success: false,
          error: "Cannot delete the last admin user",
        };
      }
    }

    // Delete user
    await User.findByIdAndDelete(userId);

    return {
      success: true,
      message: "User deleted successfully",
    };
  } catch (error: any) {
    console.error("Delete user error:", error);
    return {
      success: false,
      error: error.message || "Failed to delete user",
    };
  }
}

/**
 * Get user statistics (admin only)
 */
export async function getUserStatsAction() {
  try {
    // Check if user is admin
    await requireAdmin();

    // Connect to database
    await connectDB();

    // Get counts by role
    const [totalUsers, adminCount, pmCount, memberCount] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: USER_ROLES.ADMIN }),
      User.countDocuments({ role: USER_ROLES.PROJECT_MANAGER }),
      User.countDocuments({ role: USER_ROLES.TEAM_MEMBER }),
    ]);

    return {
      success: true,
      stats: {
        total: totalUsers,
        admins: adminCount,
        projectManagers: pmCount,
        teamMembers: memberCount,
      },
    };
  } catch (error: any) {
    console.error("Get user stats error:", error);
    return {
      success: false,
      error: error.message || "Failed to fetch user statistics",
    };
  }
}
