"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "../../store";
import api from "../../lib/api";
import toast from "react-hot-toast";

const INTERESTS = ["Music 🎵","Gaming 🎮","Movies 🎬","Travel ✈️","Sports ⚽","Art 🎨","Food 🍕","Tech 💻","Fitness 💪","Books 📚","Fashion 👗","Pets 🐾"];

export default function SetupPage() {
  const router = useRouter();
  const { user, setUser } = useStore();
  const [name, setName] = useState(user?.display_name || "");
  const [bio, setBio] = useState("");
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [interests, setInterests] = useState([]);
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const toggleInterest = (i) => setInterests(p => p.includes(i) ? p.filter(x => x !== i) : p.length < 5 ? [...p, i] : p);

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setAvatar(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async () => {
    if (!name.trim()) return toast.error("Enter your display name");
    setLoading(true);
    try {
      // Upload avatar if selected
      if (avatar) {
        const fd = new FormData();
        fd.append("avatar", avatar);
        await api.post("/profile/avatar", fd);
      }
      // Update profile
      const { data } = await api.put("/profile", { display_name: name, bio, gender, age: age ? +age : null, interests });
      setUser(data);
      toast.success("Profile ready! 🎉");
      router.push("/home");
    } catch {
      toast.error("Failed to save profile");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen mesh-bg" style={{ padding: "24px", fontFamily: "'Sora', sans-serif" }}>
      <div style={{ textAlign: "center", marginBottom: "28px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: 800, marginBottom: "6px" }}>Set up your profile</h1>
        <p style={{ color: "#6b7280", fontSize: "14px" }}>This is shown when you choose to reveal yourself</p>
      </div>

      {/* Avatar */}
      <div style={{ display: "flex", justifyContent: "center", marginBottom: "28px" }}>
        <div onClick={() => fileRef.current?.click()} style={{ position: "relative", cursor: "pointer" }}>
          <div style={{ width: "96px", height: "96px", borderRadius: "50%", background: preview ? "transparent" : "rgba(139,92,246,0.15)", border: "2px solid rgba(139,92,246,0.4)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            {preview ? <img src={preview} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: "36px" }}>👤</span>}
          </div>
          <div style={{ position: "absolute", bottom: 2, right: 2, width: "28px", height: "28px", borderRadius: "50%", background: "linear-gradient(135deg,#8b5cf6,#ec4899)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px" }}>📷</div>
        </div>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleFile} />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        {/* Name */}
        <div>
          <label style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "8px", display: "block" }}>Display name *</label>
          <input placeholder="How should strangers see you?" value={name} onChange={e => setName(e.target.value)} />
        </div>

        {/* Bio */}
        <div>
          <label style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "8px", display: "block" }}>Bio</label>
          <textarea placeholder="Tell something about yourself..." value={bio} onChange={e => setBio(e.target.value)} style={{ resize: "none", height: "80px" }} />
        </div>

        {/* Gender + Age */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          <div>
            <label style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "8px", display: "block" }}>Gender</label>
            <select value={gender} onChange={e => setGender(e.target.value)}>
              <option value="">Prefer not to say</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "8px", display: "block" }}>Age</label>
            <input type="number" placeholder="18+" min="18" max="99" value={age} onChange={e => setAge(e.target.value)} />
          </div>
        </div>

        {/* Interests */}
        <div>
          <label style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "8px", display: "block" }}>Interests <span style={{ color: "#4b5563" }}>(pick up to 5)</span></label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {INTERESTS.map(i => (
              <button key={i} onClick={() => toggleInterest(i)} style={{ padding: "7px 14px", borderRadius: "20px", border: `1px solid ${interests.includes(i) ? "rgba(139,92,246,0.6)" : "rgba(255,255,255,0.1)"}`, background: interests.includes(i) ? "rgba(139,92,246,0.2)" : "rgba(255,255,255,0.04)", color: interests.includes(i) ? "#c4b5fd" : "#9ca3af", fontSize: "12px", cursor: "pointer", fontFamily: "'Sora', sans-serif" }}>
                {i}
              </button>
            ))}
          </div>
        </div>

        <button className="btn-primary" onClick={handleSubmit} disabled={loading} style={{ marginTop: "12px" }}>
          {loading ? "Saving..." : "Complete setup →"}
        </button>
        <button onClick={() => router.push("/home")} style={{ background: "none", border: "none", color: "#4b5563", fontSize: "13px", cursor: "pointer", textAlign: "center" }}>
          Skip for now
        </button>
      </div>
    </div>
  );
}
