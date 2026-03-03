"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "../../store";
import api from "../../lib/api";
import toast from "react-hot-toast";

const INTERESTS = ["Music 🎵","Gaming 🎮","Movies 🎬","Travel ✈️","Sports ⚽","Art 🎨","Food 🍕","Tech 💻","Fitness 💪","Books 📚","Fashion 👗","Pets 🐾"];

export default function ProfilePage() {
  const router = useRouter();
  const { user, setUser, logout } = useStore();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ display_name: user?.display_name || "", bio: user?.bio || "", gender: user?.gender || "", age: user?.age || "", interests: user?.interests || [] });
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const handleSave = async () => {
    setLoading(true);
    try {
      const { data } = await api.put("/profile", form);
      setUser(data);
      setEditing(false);
      toast.success("Profile updated!");
    } catch { toast.error("Update failed"); }
    setLoading(false);
  };

  const handleAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("avatar", file);
    try {
      const { data } = await api.post("/profile/avatar", fd);
      setUser({ ...user, avatar_url: data.avatar_url });
      toast.success("Avatar updated!");
    } catch { toast.error("Upload failed"); }
  };

  const toggleInterest = (i) => setForm(f => ({ ...f, interests: f.interests.includes(i) ? f.interests.filter(x => x !== i) : f.interests.length < 5 ? [...f.interests, i] : f.interests }));

  const handleLogout = () => { logout(); router.push("/"); };

  if (!user) return null;

  return (
    <div className="min-h-screen mesh-bg" style={{ fontFamily: "'Sora',sans-serif", paddingBottom: "80px" }}>
      {/* Header */}
      <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button onClick={() => router.push("/home")} style={{ background: "none", border: "none", color: "#9ca3af", fontSize: "20px", cursor: "pointer" }}>←</button>
        <span style={{ fontWeight: 700, fontSize: "16px" }}>Profile</span>
        <button onClick={() => setEditing(!editing)} style={{ background: editing ? "rgba(139,92,246,0.2)" : "rgba(255,255,255,0.06)", border: `1px solid ${editing ? "rgba(139,92,246,0.4)" : "rgba(255,255,255,0.1)"}`, color: editing ? "#c4b5fd" : "#9ca3af", borderRadius: "12px", padding: "7px 14px", fontSize: "13px", cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>
          {editing ? "Cancel" : "✏️ Edit"}
        </button>
      </div>

      {/* Avatar + name */}
      <div style={{ textAlign: "center", padding: "20px 20px 0" }}>
        <div style={{ position: "relative", display: "inline-block", marginBottom: "16px" }}>
          <div style={{ width: "96px", height: "96px", borderRadius: "50%", background: "rgba(139,92,246,0.15)", border: "3px solid rgba(139,92,246,0.4)", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {user.avatar_url ? <img src={user.avatar_url} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: "40px" }}>👤</span>}
          </div>
          {editing && (
            <div onClick={() => fileRef.current?.click()} style={{ position: "absolute", bottom: 2, right: 2, width: "28px", height: "28px", borderRadius: "50%", background: "linear-gradient(135deg,#8b5cf6,#ec4899)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", cursor: "pointer" }}>📷</div>
          )}
          <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleAvatar} />
        </div>
        <h2 style={{ fontSize: "22px", fontWeight: 800, marginBottom: "4px" }}>
          {user.display_name || user.username}
          {user.is_premium && <span style={{ marginLeft: "8px", background: "rgba(245,158,11,0.2)", color: "#fbbf24", borderRadius: "10px", padding: "2px 8px", fontSize: "12px" }}>⭐ Premium</span>}
        </h2>
        <p style={{ color: "#6b7280", fontSize: "13px" }}>@{user.username}</p>
        {user.is_guest && <div style={{ marginTop: "8px", background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.25)", borderRadius: "12px", padding: "8px 16px", fontSize: "12px", color: "#fbbf24" }}>👤 Guest mode — <span onClick={() => router.push("/auth")} style={{ textDecoration: "underline", cursor: "pointer" }}>sign up for full access</span></div>}
      </div>

      <div style={{ padding: "20px" }}>
        {editing ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div><label style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "8px", display: "block" }}>Display name</label>
              <input value={form.display_name} onChange={e => setForm(f => ({ ...f, display_name: e.target.value }))} placeholder="Your name" /></div>
            <div><label style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "8px", display: "block" }}>Bio</label>
              <textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} placeholder="About you..." style={{ resize: "none", height: "80px" }} /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div><label style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "8px", display: "block" }}>Gender</label>
                <select value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}>
                  <option value="">Prefer not</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                </select></div>
              <div><label style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "8px", display: "block" }}>Age</label>
                <input type="number" min="18" max="99" value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))} placeholder="18+" /></div>
            </div>
            <div><label style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "8px", display: "block" }}>Interests (up to 5)</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {INTERESTS.map(i => (
                  <button key={i} onClick={() => toggleInterest(i)} style={{ padding: "6px 12px", borderRadius: "20px", border: `1px solid ${form.interests.includes(i) ? "rgba(139,92,246,0.6)" : "rgba(255,255,255,0.1)"}`, background: form.interests.includes(i) ? "rgba(139,92,246,0.2)" : "transparent", color: form.interests.includes(i) ? "#c4b5fd" : "#9ca3af", fontSize: "12px", cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>{i}</button>
                ))}
              </div>
            </div>
            <button className="btn-primary" onClick={handleSave} disabled={loading}>{loading ? "Saving..." : "Save changes"}</button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {/* Info cards */}
            {[
              { label: "Bio", value: user.bio || "No bio yet", icon: "📝" },
              { label: "Gender", value: user.gender || "Not set", icon: "⚧" },
              { label: "Age", value: user.age || "Not set", icon: "🎂" },
              { label: "Location", value: user.location_city || "Not set", icon: "📍" },
            ].map(({ label, value, icon }) => (
              <div key={label} style={{ background: "rgba(20,18,40,0.6)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "14px", padding: "14px 16px", display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <span style={{ fontSize: "18px" }}>{icon}</span>
                <div>
                  <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "3px" }}>{label}</div>
                  <div style={{ fontSize: "14px", color: value.includes("Not set") || value.includes("No bio") ? "#4b5563" : "#e5e7eb" }}>{value}</div>
                </div>
              </div>
            ))}

            {/* Interests */}
            {user.interests?.length > 0 && (
              <div style={{ background: "rgba(20,18,40,0.6)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "14px", padding: "14px 16px" }}>
                <div style={{ fontSize: "11px", color: "#6b7280", marginBottom: "10px" }}>INTERESTS</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {user.interests.map(i => <span key={i} style={{ background: "rgba(139,92,246,0.12)", border: "1px solid rgba(139,92,246,0.25)", color: "#c4b5fd", borderRadius: "20px", padding: "5px 12px", fontSize: "12px" }}>{i}</span>)}
                </div>
              </div>
            )}

            {/* Premium CTA */}
            {!user.is_premium && (
              <div onClick={() => router.push("/premium")} style={{ background: "linear-gradient(135deg,rgba(139,92,246,0.15),rgba(236,72,153,0.1))", border: "1px solid rgba(139,92,246,0.3)", borderRadius: "16px", padding: "16px", cursor: "pointer" }}>
                <div style={{ fontSize: "16px", fontWeight: 700, marginBottom: "4px" }}>⭐ Upgrade to Premium</div>
                <div style={{ fontSize: "13px", color: "#9ca3af" }}>Gender filter, priority matching & more from $4.99/mo</div>
              </div>
            )}
          </div>
        )}

        {/* Logout */}
        <button onClick={handleLogout} style={{ width: "100%", marginTop: "24px", padding: "13px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: "14px", color: "#f87171", fontSize: "14px", fontWeight: 600, cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>
          🚪 Sign out
        </button>
      </div>

      {/* Bottom nav */}
      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: "480px", background: "rgba(10,8,20,0.9)", borderTop: "1px solid rgba(255,255,255,0.07)", backdropFilter: "blur(20px)", display: "flex", padding: "10px 0 20px" }}>
        {[{ icon: "🏠", label: "Home", path: "/home" },{ icon: "💬", label: "Chat", path: "/chat" },{ icon: "📖", label: "Stories", path: "/stories" },{ icon: "👤", label: "Profile", path: "/profile" }].map(({ icon, label, path }) => (
          <button key={label} onClick={() => router.push(path)} style={{ flex: 1, background: "none", border: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: "3px", cursor: "pointer", color: path === "/profile" ? "#8b5cf6" : "#6b7280" }}>
            <span style={{ fontSize: "22px" }}>{icon}</span>
            <span style={{ fontSize: "10px", fontFamily: "'Sora',sans-serif" }}>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
