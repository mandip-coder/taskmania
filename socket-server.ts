import { createServer } from "http";
import { Server, Socket } from "socket.io";

const httpServer = createServer();
const port = 4000;

interface ServerToClientEvents {
  "notification:new": (data: any) => void;
  "task:created": (data: any) => void;
  "task:updated": (data: any) => void;
  "task:deleted": (data: any) => void;
  "task:moved": (data: any) => void;
  "comment:added": (data: any) => void;
  "member:added": (data: any) => void;
  "member:removed": (data: any) => void;
  "chat:message": (data: any) => void;
  "user:typing": (data: any) => void;
  "user:stop_typing": (data: any) => void;
}

interface ClientToServerEvents {
  "join-project": (projectId: string) => void;
  "leave-project": (projectId: string) => void;
  "join-user": (userId: string) => void;
  "notification:dispatch": (data: { recipientId: string; notification: any }) => void;
  "task:created": (data: any) => void;
  "task:updated": (data: any) => void;
  "task:deleted": (data: any) => void;
  "task:moved": (data: any) => void;
  "comment:added": (data: any) => void;
  "member:added": (data: any) => void;
  "member:removed": (data: any) => void;
  "chat:message": (data: any) => void;
  "user:typing": (data: { userName: string; projectId: string }) => void;
  "user:stop_typing": (data: { userName: string; projectId: string }) => void;
}

interface InterServerEvents {
  ping: () => void;
}

interface SocketData {
  userId: string;
}

const io = new Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Join project rooms
  socket.on("join-project", (projectId) => {
    socket.join(`project:${projectId}`);
    // console.log(`[Server] User ${socket.id} joined project: ${projectId}`);
  });

  socket.on("leave-project", (projectId) => {
    socket.leave(`project:${projectId}`);
  });

  // User private room
  socket.on("join-user", (userId) => {
    socket.join(`user:${userId}`);
    // console.log(`[Server] User ${socket.id} joined user room: user:${userId}`);
  });

  // Notification Dispatch (Client -> Server -> Recipient)
  socket.on("notification:dispatch", (data) => {
    const { recipientId, notification } = data;
    // console.log(`[Server] Dispatching notification to user:${recipientId}`);
    socket.to(`user:${recipientId}`).emit("notification:new", notification);
  });

  // Task events
  socket.on("task:created", (data) => {
    console.log(`[Server] Task Created in ${data.projectId}`);
    io.to(`project:${data.projectId}`).emit("task:created", data);
  });

  socket.on("task:updated", (data) => {
    io.to(`project:${data.projectId}`).emit("task:updated", data);
  });

  socket.on("task:deleted", (data) => {
    io.to(`project:${data.projectId}`).emit("task:deleted", data);
  });

  socket.on("task:moved", (data) => {
    io.to(`project:${data.projectId}`).emit("task:moved", data);
  });

  // Comment events
  socket.on("comment:added", (data) => {
    io.to(`project:${data.projectId}`).emit("comment:added", data);
  });

  // Member events
  socket.on("member:added", (data) => {
    io.to(`project:${data.projectId}`).emit("member:added", data);
  });

  socket.on("member:removed", (data) => {
    io.to(`project:${data.projectId}`).emit("member:removed", data);
  });

  // Chat events
  socket.on("chat:message", (data) => {
    console.log(`[Server] Chat Message in ${data.projectId}:`, data.content);
    socket.to(`project:${data.projectId}`).emit("chat:message", data);
  });

  // User presence
  socket.on("user:typing", (data) => {
    io.to(`project:${data.projectId}`).emit("user:typing", {
      userName: data.userName,
      projectId: data.projectId,
    });
  });

  socket.on("user:stop_typing", (data) => {
    io.to(`project:${data.projectId}`).emit("user:stop_typing", {
      userName: data.userName,
      projectId: data.projectId,
    });
  });

  socket.on("disconnect", () => {
    // console.log("User disconnected");
  });
});

httpServer.on("error", (err: any) => {
  if (err.code === "EADDRINUSE") {
    console.error(`ERROR: Port ${port} is already in use! Please kill the process using this port.`);
  } else {
    console.error("Socket Server Error:", err);
  }
});

httpServer.listen(port, "0.0.0.0", () => {
  console.log(`> Socket Server Ready on port ${port}`);
});
