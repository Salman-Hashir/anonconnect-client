"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "../../store";
import api from "../../lib/api";
import toast from "react-hot-toast";

export default function AuthPage() {
  const router = useRouter();
  const { setAuth } = useStore();
  const [step, setStep] = useState("email"); // email | otp
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  const sendOTP = async () => {
    if (!email.includes("@")) return toast.error("Enter a valid email");
    setLoading(true);
    try {
      await api.post("/auth/send-otp", { email });
      toast.success("Code sent to your email!");
      setStep("otp");
    } catch {
      toast.error("Failed to send code. Check your email.");
    }
    setLoading(false);
  };

  const verifyOTP = async () => {
    if (otp.length < 6) return toast.error("Enter the 6-digit code");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/verify-otp", { email, code: otp, username });
      setAuth(data.user, data.token);
      toast.success("Welcome to AnonConnect! 🎉");
      router.push(data.user.display_name ? "/home" : "/setup");
    } catch (e) {
      toast.error(e.response?.data?.error || "Invalid code");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen mesh-bg flex flex-col" style={{ fontFamily: "'Sora', sans-serif" }}>
      {/* Back button */}
      <div style={{ padding: "20px 24px" }}>
        <button onClick={() => step === "otp" ? setStep("email") : router.back()} style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#e5e7eb", borderRadius: "12px", padding: "8px 16px", fontSize: "13px", cursor: "pointer" }}>
          ← Back
        </button>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 24px 48px" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <div style={{ width: "64px", height: "64px", borderRadius: "20px", background: "linear-gradient(135deg, #8b5cf6, #ec4899)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", margin: "0 auto 16px", boxShadow: "0 0 40px rgba(139,92,246,0.4)" }}>
            💫
          </div>
          <h1 style={{ fontSize: "26px", fontWeight: 800, marginBottom: "8px" }}>
            {step === "email" ? "Welcome back" : "Check your email"}
          </h1>
          <p style={{ color: "#6b7280", fontSize: "14px" }}>
            {step === "email" ? "Sign in or create your account" : `We sent a 6-digit code to ${email}`}
          </p>
        </div>

        {/* Form */}
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {step === "email" ? (
            <>
              <div>
                <label style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "8px", display: "block" }}>Email address</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendOTP()}
                  autoFocus
                />
              </div>
              <div>
                <label style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "8px", display: "block" }}>Username <span style={{ color: "#4b5563" }}>(new users)</span></label>
                <input
                  type="text"
                  placeholder="cooluser123"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                />
              </div>
              <button className="btn-primary" onClick={sendOTP} disabled={loading} style={{ marginTop: "8px" }}>
                {loading ? "Sending..." : "Send verification code →"}
              </button>
            </>
          ) : (
            <>
              <div>
                <label style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "8px", display: "block" }}>6-digit code</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="000000"
                  maxLength={6}
                  value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, ""))}
                  onKeyDown={e => e.key === "Enter" && verifyOTP()}
                  autoFocus
                  style={{ fontSize: "28px", letterSpacing: "12px", textAlign: "center", fontWeight: 700 }}
                />
              </div>
              <button className="btn-primary" onClick={verifyOTP} disabled={loading} style={{ marginTop: "8px" }}>
                {loading ? "Verifying..." : "Verify & Continue →"}
              </button>
              <button onClick={sendOTP} style={{ background: "none", border: "none", color: "#8b5cf6", fontSize: "13px", cursor: "pointer", textAlign: "center", marginTop: "4px" }}>
                Resend code
              </button>
            </>
          )}
        </div>

        {/* Divider */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", margin: "24px 0" }}>
          <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.08)" }} />
          <span style={{ color: "#4b5563", fontSize: "12px" }}>or</span>
          <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.08)" }} />
        </div>

        <button className="btn-ghost" onClick={() => router.push("/")}>
          Continue as guest (limited)
        </button>

        <p style={{ color: "#374151", fontSize: "12px", textAlign: "center", marginTop: "20px" }}>
          Full access includes video calls, profile photos, stories, and priority matching.
        </p>
      </div>
    </div>
  );
}
