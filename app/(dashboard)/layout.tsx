import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { authConfig } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";

export default async function Layout({ children }: { children: React.ReactNode }) {
  // Server-side authentication check
  const session = await getServerSession(authConfig);

  if (!session) {
    redirect("/login");
  }

  // Check for admin routes if needed
  // This would be handled in a nested admin layout if you have one

  return <DashboardLayout>{children}</DashboardLayout>;
}
