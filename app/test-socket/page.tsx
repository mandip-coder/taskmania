"use client";

import { useEffect, useState } from "react";
import { io } from "socket.io-client";

export default function TestSocketPage() {
  const [logs, setLogs] = useState<string[]>([]);
  const [status, setStatus] = useState("Disconnected");

  const addLog = (msg: string) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev]);
  };

  useEffect(() => {
    addLog("Initializing socket connection to http://localhost:4000...");

    // Direct connection bypassing all env vars and hooks
    const socket = io("http://localhost:4000", {
      transports: ["polling"], // Force HTTP polling to test reachability
    });

    socket.on("connect", () => {
      setStatus("Connected! ✅");
      addLog(`Connected with ID: ${socket.id}`);
    });

    socket.on("connect_error", (err) => {
      setStatus("Error ❌");
      addLog(`Connection Error: ${err.message}`);
      console.error(err);
    });

    socket.on("disconnect", (reason) => {
      setStatus("Disconnected ⚠️");
      addLog(`Disconnected: ${reason}`);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div className="p-10 font-mono">
      <h1 className="text-2xl font-bold mb-4">Socket Diagnostic Page</h1>
      <div className="mb-4">
        Status: <span className="font-bold">{status}</span>
      </div>
      <div className="bg-gray-100 dark:bg-gray-900 p-4 rounded h-96 overflow-auto border">
        {logs.map((log, i) => (
          <div key={i} className="mb-1 border-b border-gray-700/10 pb-1">
            {log}
          </div>
        ))}
      </div>
    </div>
  );
}
