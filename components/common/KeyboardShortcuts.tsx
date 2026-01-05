"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function KeyboardShortcuts() {
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K - Quick search (future feature)
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        // Open search modal
        console.log("Quick search");
      }

      // Cmd/Ctrl + N - New project
      if ((e.metaKey || e.ctrlKey) && e.key === "n") {
        e.preventDefault();
        router.push("/projects");
      }

      // Cmd/Ctrl + / - Show keyboard shortcuts
      if ((e.metaKey || e.ctrlKey) && e.key === "/") {
        e.preventDefault();
        // Show shortcuts modal
        console.log("Show shortcuts");
      }

      // G then D - Go to dashboard
      if (e.key === "g") {
        const secondKey = (event: KeyboardEvent) => {
          if (event.key === "d") {
            router.push("/dashboard");
          } else if (event.key === "p") {
            router.push("/projects");
          } else if (event.key === "t") {
            router.push("/tasks");
          }
          window.removeEventListener("keydown", secondKey);
        };
        window.addEventListener("keydown", secondKey);
        setTimeout(() => window.removeEventListener("keydown", secondKey), 1000);
      }

      // Escape - Close modals (handled by individual components)
      if (e.key === "Escape") {
        // Modals handle this individually
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  return null;
}
