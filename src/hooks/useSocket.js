import { useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { useStore } from "../store";

let socketInstance = null;

export const useSocket = () => {
  const token = useStore((s) => s.token);
  const { setStranger, addMessage, clearChat, setConnected, setMatching, setOnlineCount, setSession } = useStore();

  useEffect(() => {
    if (!token) return;
    if (socketInstance?.connected) return;

    socketInstance = io(process.env.NEXT_PUBLIC_WS_URL || "http://localhost:4000", {
      auth: { token },
      transports: ["websocket"],
    });

    socketInstance.on("connect", () => setConnected(true));
    socketInstance.on("disconnect", () => setConnected(false));

    socketInstance.on("matched", ({ stranger, sessionId }) => {
      setStranger(stranger);
      setSession(sessionId);
      setMatching(false);
    });

    socketInstance.on("waiting", () => setMatching(true));

    socketInstance.on("message", (msg) => addMessage({ ...msg, own: false }));

    socketInstance.on("partner_left", () => {
      addMessage({ id: Date.now(), type: "system", content: "Stranger has left the chat." });
      setStranger(null);
    });

    socketInstance.on("online_count", ({ count, waiting }) => setOnlineCount(count, waiting));

    socketInstance.on("banned", () => {
      clearChat();
      alert("You have been banned for violating community guidelines.");
    });

    return () => {
      socketInstance?.disconnect();
      socketInstance = null;
    };
  }, [token]);

  return socketInstance;
};

export const getSocket = () => socketInstance;
