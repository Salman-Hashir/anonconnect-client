"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "../store";
import api from "../lib/api";
import toast from "react-hot-toast";

export default function Home() {
  const router = useRouter();
  const { token, setAuth } = useStore();
  const [loading, setLoading] = useState(false);
  const [count, setCount] = useState(2847);

  useEffect(() => {
    if (token) router.replace("/home");
    // Fake online counter animation
    const t = setInterval(() => setCount(c => c + Math.floor(Math.random() * 3) - 1), 3000);
    return () => clearInterval(t);
  }, [token]);

  const handleGuest = async () => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/guest");
      setAuth(data.user, data.token);
      router.push("/home");
    } catch {
      toast.error("Failed to start. Try again.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen mesh-bg flex flex-col" style={{ fontFamily: "'Sora', sans-serif" }}>

      {/* Decorative orbs */}
      <div style={{ position: "fixed", top: "-100px", left: "-100px", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "fixed", bottom: "-100px", right: "-100px", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(236,72,153,0.15) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />

      {/* Header */}
      <header style={{ padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", zIndex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ width: "32px", height: "32px", borderRadius: "10px", background: "linear-gradient(135deg, #8b5cf6, #ec4899)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>💫</div>
          <span style={{ fontWeight: 800, fontSize: "18px" }}>AnonConnect</span>
        </div>
        <button onClick={() => router.push("/auth")} style={{ background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)", color: "#c4b5fd", borderRadius: "12px", padding: "8px 16px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>
          Sign in
        </button>
      </header>

      {/* Hero */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "20px 24px 40px", position: "relative", zIndex: 1 }}>

        {/* Online badge */}
        <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.25)", borderRadius: "20px", padding: "6px 14px", marginBottom: "28px" }}>
          <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 8px #22c55e" }} />
          <span style={{ fontSize: "13px", color: "#86efac", fontWeight: 600 }}>{count.toLocaleString()} online now</span>
        </div>

        {/* Big avatar cluster */}
        <div style={{ position: "relative", width: "200px", height: "200px", marginBottom: "32px" }} className="float">
          {/* Center orb */}
          <div style={{ position: "absolute", inset: "30px", borderRadius: "50%", background: "linear-gradient(135deg, #8b5cf6, #ec4899)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "48px", boxShadow: "0 0 60px rgba(139,92,246,0.5)" }}>
            💫
          </div>
          {/* Orbiting avatars */}
          {["🐼", "🦊", "🐸", "🦋", "🐬", "🦁"].map((emoji, i) => {
            const angle = (i * 60 * Math.PI) / 180;
            const x = 100 + 80 * Math.cos(angle) - 20;
            const y = 100 + 80 * Math.sin(angle) - 20;
            return (
              <div key={i} style={{ position: "absolute", left: x, top: y, width: "40px", height: "40px", borderRadius: "50%", background: "rgba(20,18,40,0.9)", border: "2px solid rgba(139,92,246,0.4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>
                {emoji}
              </div>
            );
          })}
        </div>

        {/* Headline */}
        <h1 style={{ fontSize: "36px", fontWeight: 800, textAlign: "center", lineHeight: 1.1, marginBottom: "14px" }}>
          Meet strangers<br />
          <span className="gradient-text">anonymously</span>
        </h1>
        <p style={{ color: "#9ca3af", textAlign: "center", fontSize: "15px", lineHeight: 1.6, marginBottom: "36px", maxWidth: "320px" }}>
          Random chat, video calls, voice messages — all anonymous. Reveal yourself only when you're ready.
        </p>

        {/* CTA buttons */}
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "12px" }}>
          <button className="btn-primary" onClick={handleGuest} disabled={loading} style={{ fontSize: "16px", padding: "16px" }}>
            {loading ? "Starting..." : "🎲 Start chatting — no signup"}
          </button>
          <button className="btn-ghost" onClick={() => router.push("/auth")}>
            ✉️ Sign up for full access
          </button>
        </div>

        {/* Feature pills */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "32px", justifyContent: "center" }}>
          {["📹 Video calls", "🎤 Voice chat", "📸 Photo & video", "📍 Location", "🛡️ Anonymous", "⭐ Premium filters"].map(f => (
            <span key={f} style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "20px", padding: "6px 14px", fontSize: "12px", color: "#9ca3af" }}>{f}</span>
          ))}
        </div>

        {/* Feature cards */}
        <div style={{ width: "100%", marginTop: "44px", display: "flex", flexDirection: "column", gap: "12px" }}>
          {[
            { icon: "🎲", title: "Random matching", desc: "Get instantly matched with a stranger from anywhere in the world" },
            { icon: "📹", title: "Video & voice calls", desc: "Go face-to-face or voice-only — built with WebRTC for crystal clarity" },
            { icon: "👁️", title: "Reveal when ready", desc: "Start anonymous. Share your real profile only when you trust them" },
            { icon: "⭐", title: "Premium features", desc: "Filter by gender, interests, and get priority matching with Premium" },
          ].map(({ icon, title, desc }) => (
            <div key={title} style={{ background: "rgba(20,18,40,0.6)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "18px", padding: "18px", display: "flex", gap: "14px", alignItems: "flex-start" }}>
              <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", flexShrink: 0 }}>
                {icon}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: "15px", marginBottom: "4px" }}>{title}</div>
                <div style={{ color: "#6b7280", fontSize: "13px", lineHeight: 1.5 }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer note */}
        <p style={{ color: "#374151", fontSize: "12px", textAlign: "center", marginTop: "32px", lineHeight: 1.6 }}>
          By using AnonConnect you agree to our terms. Be respectful — users can report and block. Violations lead to permanent bans.
        </p>
      </main>
    </div>
  );
}
