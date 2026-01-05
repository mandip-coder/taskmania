import { authConfig } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Redirect authenticated users to dashboard
  const session = await getServerSession(authConfig);

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-zinc-900 p-4">
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  );
}
