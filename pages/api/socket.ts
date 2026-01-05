import { NextApiRequest } from "next";
import { Server as HTTPServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import { initSocketIO } from "@/lib/socket";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default function handler(req: NextApiRequest, res: any) {
  if (res.socket.server.io) {
    console.log("Socket is already running");
  } else {
    console.log("Socket is initializing...");
    const httpServer: HTTPServer = res.socket.server as any;
    const io = initSocketIO(httpServer);
    res.socket.server.io = io;
  }

  res.end();
}
