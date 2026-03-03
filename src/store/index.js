import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useStore = create(
  persist(
    (set, get) => ({
      // Auth
      user: null,
      token: null,
      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      setAuth: (user, token) => set({ user, token }),
      logout: () => set({ user: null, token: null }),

      // Chat
      currentSession: null,
      stranger: null,
      messages: [],
      isMatching: false,
      isConnected: false,
      setSession: (session) => set({ currentSession: session }),
      setStranger: (stranger) => set({ stranger }),
      addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
      clearChat: () => set({ currentSession: null, stranger: null, messages: [] }),
      setMatching: (v) => set({ isMatching: v }),
      setConnected: (v) => set({ isConnected: v }),

      // Online
      onlineCount: 0,
      waitingCount: 0,
      setOnlineCount: (count, waiting) => set({ onlineCount: count, waitingCount: waiting }),
    }),
    { name: "anonconnect", partialize: (s) => ({ user: s.user, token: s.token }) }
  )
);
