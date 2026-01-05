"use client";

import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useSession } from "next-auth/react";

let socket: Socket | null = null;

export function useSocket() {
  const { data: session } = useSession();
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!session?.user) return;

    const socketInitializer = async () => {
      // await fetch("/api/socket"); // Not needed with custom server

      if (!socket) {
        // Connect to using Next.js proxy (rewrites to port 4000)
        socket = io({
          path: "/socket.io",
          transports: ["websocket", "polling"],
          timeout: 20000, // 20 seconds connection timeout
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: Infinity,
          autoConnect: true,
          forceNew: false,
          auth: {
            token: {
              userId: session.user.id,
              email: session.user.email,
            },
          },
        });

        socket.on("connect", () => {
          setIsConnected(true);
          console.log("✅ Socket connected:", socket?.id);

          // Join user specific room for personal notifications
          if (session?.user?.id) {
            socket?.emit("join-user", session.user.id);
          }
        });

        socket.on("connect_error", (err) => {
          console.error("❌ Socket connection error:", err.message);
          console.error("Error details:", err);
          setIsConnected(false);
        });

        socket.on("disconnect", (reason) => {
          setIsConnected(false);
          console.log("🔌 Socket disconnected:", reason);
        });

        socket.on("reconnect_attempt", (attemptNumber) => {
          console.log(`🔄 Reconnection attempt #${attemptNumber}`);
        });

        socket.on("reconnect", (attemptNumber) => {
          console.log(`✅ Reconnected after ${attemptNumber} attempts`);
          setIsConnected(true);
        });
      } else {
        if (socket.connected) {
          setIsConnected(true);
        }
      }
    };

    socketInitializer();

    // Cleanup listeners when session changes to avoid duplicates
    return () => {
      // We don't disconnect here to persist connection across navigation,
      // but we could remove specific listeners if needed.
    };
  }, [session]);

  return { socket, isConnected };
}

export function useProjectSocket(projectId: string) {
  const { socket, isConnected } = useSocket();

  useEffect(() => {
    if (!socket || !isConnected || !projectId) return;

    socket.emit("join-project", projectId);

    return () => {
      socket.emit("leave-project", projectId);
    };
  }, [socket, isConnected, projectId]);

  return { socket, isConnected };
}
