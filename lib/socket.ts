import { Server as HTTPServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import { NextApiRequest } from "next";
import { getToken } from "next-auth/jwt";

let io: SocketIOServer | null = null;

export function initSocketIO(httpServer: HTTPServer) {
  if (io) {
    return io;
  }

  io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
    },
  });

  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error("Authentication error"));
      }

      // Verify token (you'll need to implement this based on your auth)
      socket.data.userId = token.userId;
      socket.data.userEmail = token.email;
      next();
    } catch (error) {
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", (socket) => {
    console.log("User connected:", socket.data.userEmail);

    // Join project rooms
    socket.on("join-project", (projectId: string) => {
      socket.join(`project:${projectId}`);
      console.log(`User ${socket.data.userEmail} joined project ${projectId}`);
    });

    // Leave project rooms
    socket.on("leave-project", (projectId: string) => {
      socket.leave(`project:${projectId}`);
      console.log(`User ${socket.data.userEmail} left project ${projectId}`);
    });

    // Task events
    socket.on("task:created", (data) => {
      socket.to(`project:${data.projectId}`).emit("task:created", data);
    });

    socket.on("task:updated", (data) => {
      socket.to(`project:${data.projectId}`).emit("task:updated", data);
    });

    socket.on("task:deleted", (data) => {
      socket.to(`project:${data.projectId}`).emit("task:deleted", data);
    });

    socket.on("task:moved", (data) => {
      socket.to(`project:${data.projectId}`).emit("task:moved", data);
    });

    // Comment events
    socket.on("comment:added", (data) => {
      socket.to(`project:${data.projectId}`).emit("comment:added", data);
    });

    // Member events
    socket.on("member:added", (data) => {
      socket.to(`project:${data.projectId}`).emit("member:added", data);
    });

    socket.on("member:removed", (data) => {
      socket.to(`project:${data.projectId}`).emit("member:removed", data);
    });

    // Chat events
    socket.on("chat:message", (data) => {
      socket.to(`project:${data.projectId}`).emit("chat:message", data);
    });

    // User presence
    socket.on("user:typing", (data) => {
      socket.to(`project:${data.projectId}`).emit("user:typing", {
        userName: data.userName,
        projectId: data.projectId,
      });
    });

    socket.on("user:stop_typing", (data) => {
      socket.to(`project:${data.projectId}`).emit("user:stop_typing", {
        userName: data.userName,
        projectId: data.projectId,
      });
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.data.userEmail);
    });
  });

  return io;
}

export function getIO(): SocketIOServer {
  if (!io) {
    throw new Error("Socket.IO not initialized");
  }
  return io;
}

// Helper to emit events
export function emitToProject(projectId: string, event: string, data: any) {
  if (io) {
    io.to(`project:${projectId}`).emit(event, data);
  }
}
