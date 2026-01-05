import { DefaultSession } from "next-auth";
import { UserRole } from "@/lib/constants";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      email: string;
      name: string;
      avatar?: string;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    role: UserRole;
    email: string;
    name: string;
    avatar?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: UserRole;
    email: string;
    name: string;
    avatar?: string;
  }
}
