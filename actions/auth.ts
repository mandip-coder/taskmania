"use server";

import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";

export async function loginAction(email: string, password: string) {
  try {
    // Validate input
    if (!email || !password) {
      return { success: false, error: "Email and password are required" };
    }

    // Connect to database
    await connectDB();

    // Find user and include password field
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return { success: false, error: "Invalid email or password" };
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return { success: false, error: "Invalid email or password" };
    }

    // Return success - the client will handle the actual signIn
    return {
      success: true,
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
      }
    };
  } catch (error: any) {
    console.error("Login action error:", error);
    return { success: false, error: "An error occurred during login" };
  }
}

export async function registerAction(data: RegisterInput) {
  try {
    // Validate input
    const validatedFields = registerSchema.safeParse(data);

    if (!validatedFields.success) {
      return {
        success: false,
        error: validatedFields.error.issues[0].message,
      };
    }

    const { name, email, password } = validatedFields.data;

    // Connect to database
    await connectDB();

    // Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return { success: false, error: "Email already registered" };
    }

    // Create new user
    await User.create({
      name,
      email,
      password, // Will be hashed by the pre-save hook
    });

    return { success: true, message: "Account created successfully" };
  } catch (error) {
    console.error("Registration error:", error);
    return { success: false, error: "An error occurred during registration" };
  }
}
