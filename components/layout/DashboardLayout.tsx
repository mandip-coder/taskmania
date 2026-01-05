"use client";

import { Sidebar } from "./Sidebar";
import { MobileSidebar } from "./MobileSidebar";
import { Header } from "./Header";
import { KeyboardShortcuts } from "@/components/common/KeyboardShortcuts";
import { SessionProvider } from "next-auth/react";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <KeyboardShortcuts />
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <MobileSidebar />

        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />

          <main className="flex-1 overflow-y-auto bg-background p-6">
            {children}
          </main>
        </div>
      </div>
    </SessionProvider>
  );
}
