"use client";
import { useRouter } from "next/navigation";
import { useStore } from "../../store";
import api from "../../lib/api";
import toast from "react-hot-toast";
import { useState } from "react";

export default function PremiumPage() {
  const router = useRouter();
  const { user } = useStore();
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const { data } = await api.post("/premium/checkout");
      window.location.href = data.url;
    } catch {
      toast.error("Payment setup failed. Try again.");
    }
    setLoading(false);
  };

  const features = [
    { icon: "⚧", title: "Gender filter", desc: "Match with exactly who you want", free: false },
    { icon: "🎲", title: "Unlimited matches", desc: "Skip as many times as you want", free: true },
    { icon: "⚡", title: "Priority matching", desc: "Get matched 3x faster", free: false },
    { icon: "📹", title: "Video & voice calls", desc: "Face-to-face with strangers", free: true },
    { icon: "📸", title: "Photo & video sharing", desc: "Share media in chats", free: true },
    { icon: "👤", title: "Full profile", desc: "Photo, bio, interests, age", free: true },
    { icon: "📖", title: "Stories", desc: "24-hour photo/video stories", free: true },
    { icon: "🌍", title: "Location sharing", desc: "Share your location in chat", free: true },
    { icon: "🎨", title: "Premium badge", desc: "Stand out with a ⭐ badge", free: false },
  ];

  return (
    <div className="min-h-screen mesh-bg" style={{ fontFamily: "'Sora',sans-serif", padding: "20px 20px 48px" }}>
      <button onClick={() => router.back()} style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#e5e7eb", borderRadius: "12px", padding: "8px 16px", fontSize: "13px", cursor: "pointer", marginBottom: "24px" }}>← Back</button>

      {/* Hero */}
      <div style={{ textAlign: "center", marginBottom: "32px" }}>
        <div style={{ fontSize: "56px", marginBottom: "12px" }}>⭐</div>
        <h1 style={{ fontSize: "28px", fontWeight: 800, marginBottom: "8px" }}>
          <span className="gradient-text">AnonConnect</span> Premium
        </h1>
        <p style={{ color: "#6b7280", fontSize: "14px", lineHeight: 1.6 }}>
          Unlock the full experience — find exactly who you're looking for
        </p>
      </div>

      {/* Price card */}
      <div style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.2), rgba(236,72,153,0.15))", border: "1px solid rgba(139,92,246,0.3)", borderRadius: "24px", padding: "24px", textAlign: "center", marginBottom: "24px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "12px", right: "12px", background: "linear-gradient(135deg,#f59e0b,#ef4444)", borderRadius: "10px", padding: "4px 10px", fontSize: "11px", fontWeight: 700 }}>MOST POPULAR</div>
        <div style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "8px" }}>Monthly plan</div>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: "4px", marginBottom: "4px" }}>
          <span style={{ fontSize: "42px", fontWeight: 800, color: "#fff" }}>$4.99</span>
          <span style={{ color: "#6b7280", fontSize: "14px" }}>/month</span>
        </div>
        <div style={{ color: "#86efac", fontSize: "13px", marginBottom: "20px" }}>Cancel anytime</div>
        <button className="btn-primary" onClick={handleUpgrade} disabled={loading || user?.is_premium} style={{ fontSize: "15px", padding: "14px" }}>
          {user?.is_premium ? "✅ Already Premium!" : loading ? "Redirecting..." : "Upgrade to Premium →"}
        </button>
      </div>

      {/* Features */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <div style={{ fontSize: "13px", fontWeight: 700, color: "#6b7280", marginBottom: "4px" }}>WHAT'S INCLUDED</div>
        {features.map(({ icon, title, desc, free }) => (
          <div key={title} style={{ display: "flex", alignItems: "center", gap: "14px", background: "rgba(20,18,40,0.6)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "14px", padding: "14px" }}>
            <span style={{ fontSize: "22px" }}>{icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "14px", fontWeight: 600, marginBottom: "2px" }}>{title}</div>
              <div style={{ fontSize: "12px", color: "#6b7280" }}>{desc}</div>
            </div>
            <span style={{ fontSize: "16px" }}>{free ? "✅" : "⭐"}</span>
          </div>
        ))}
      </div>

      <p style={{ color: "#374151", fontSize: "11px", textAlign: "center", marginTop: "24px", lineHeight: 1.6 }}>
        ✅ = Free for all users &nbsp; ⭐ = Premium only<br />
        Powered by Stripe. Secure payment. Cancel anytime.
      </p>
    </div>
  );
}
