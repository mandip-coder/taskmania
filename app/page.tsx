import { redirect } from "next/navigation";
import { authConfig } from "@/lib/auth";
import { getServerSession } from "next-auth/next";

export default async function Home() {
  const session = await getServerSession(authConfig);

  if (session) {
    redirect("/dashboard");
  } else {
    redirect("/login");
  }
}
