"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "../../store";
import api from "../../lib/api";
import toast from "react-hot-toast";

export default function StoriesPage() {
  const router = useRouter();
  const { token } = useStore();
  const [stories, setStories] = useState([]);
  const [active, setActive] = useState(null);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef();

  useEffect(() => {
    if (!token) router.replace("/");
    loadStories();
  }, [token]);

  useEffect(() => {
    if (active === null) return;
    setProgress(0);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          nextStory();
          return 0;
        }
        return p + 2;
      });
    }, 100);
    api.post(`/stories/${stories[active]?.id}/view`).catch(() => {});
    return () => clearInterval(timerRef.current);
  }, [active]);

  const nextStory = () => {
    if (active < stories.length - 1) setActive(a => a + 1);
    else { setActive(null); clearInterval(timerRef.current); }
  };

  const loadStories = async () => {
    try {
      const { data } = await api.get("/stories");
      setStories(data);
    } catch {}
  };

  // Story viewer overlay
  if (active !== null && stories[active]) {
    const s = stories[active];
    return (
      <div style={{ position: "fixed", inset: 0, background: "#000", zIndex: 100, fontFamily: "'Sora',sans-serif", maxWidth: "480px", margin: "0 auto" }} onClick={nextStory}>
        {/* Progress bars */}
        <div style={{ position: "absolute", top: "12px", left: "12px", right: "12px", display: "flex", gap: "4px", zIndex: 10 }}>
          {stories.map((_, i) => (
            <div key={i} style={{ flex: 1, height: "3px", borderRadius: "2px", background: "rgba(255,255,255,0.3)", overflow: "hidden" }}>
              <div style={{ height: "100%", background: "#fff", width: i < active ? "100%" : i === active ? `${progress}%` : "0%", transition: "width 0.1s linear" }} />
            </div>
          ))}
        </div>

        {/* Header */}
        <div style={{ position: "absolute", top: "28px", left: "12px", right: "12px", display: "flex", alignItems: "center", gap: "10px", zIndex: 10 }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "50%", border: "2px solid white", overflow: "hidden" }}>
            {s.avatar_url ? <img src={s.avatar_url} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ width: "100%", height: "100%", background: "#333", display: "flex", alignItems: "center", justifyContent: "center" }}>👤</div>}
          </div>
          <div>
            <div style={{ color: "white", fontWeight: 700, fontSize: "14px" }}>{s.display_name}</div>
            <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "11px" }}>{new Date(s.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
          </div>
          <button onClick={(e) => { e.stopPropagation(); setActive(null); }} style={{ marginLeft: "auto", background: "none", border: "none", color: "white", fontSize: "22px", cursor: "pointer" }}>✕</button>
        </div>

        {/* Media */}
        {s.media_type === "image" ? (
          <img src={s.media_url} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <video src={s.media_url} autoPlay loop style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}

        {/* Caption */}
        {s.caption && (
          <div style={{ position: "absolute", bottom: "60px", left: "16px", right: "16px", color: "white", fontSize: "16px", fontWeight: 600, textShadow: "0 2px 8px rgba(0,0,0,0.8)", textAlign: "center" }}>
            {s.caption}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen mesh-bg" style={{ fontFamily: "'Sora',sans-serif", paddingBottom: "80px" }}>
      <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontWeight: 800, fontSize: "18px" }}>📖 Stories</span>
        <button onClick={() => router.push("/stories/add")} style={{ background: "linear-gradient(135deg,#8b5cf6,#ec4899)", border: "none", color: "white", borderRadius: "12px", padding: "8px 16px", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>
          + Add story
        </button>
      </div>

      {stories.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 20px" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>📖</div>
          <div style={{ fontWeight: 700, fontSize: "16px", marginBottom: "8px" }}>No stories yet</div>
          <div style={{ color: "#6b7280", fontSize: "13px", marginBottom: "24px" }}>Be the first to share a moment!</div>
          <button className="btn-primary" onClick={() => router.push("/stories/add")} style={{ maxWidth: "200px", margin: "0 auto" }}>Add story</button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2px", padding: "0 2px" }}>
          {stories.map((s, i) => (
            <div key={s.id} onClick={() => setActive(i)} style={{ aspectRatio: "9/16", position: "relative", overflow: "hidden", cursor: "pointer", borderRadius: "4px" }}>
              {s.media_type === "image" ? (
                <img src={s.media_url} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <video src={s.media_url} style={{ width: "100%", height: "100%", objectFit: "cover" }} muted />
              )}
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.7))" }} />
              <div style={{ position: "absolute", bottom: "10px", left: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
                <div style={{ width: "24px", height: "24px", borderRadius: "50%", border: "2px solid white", overflow: "hidden" }}>
                  {s.avatar_url ? <img src={s.avatar_url} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ background: "#333", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px" }}>👤</div>}
                </div>
                <span style={{ color: "white", fontSize: "11px", fontWeight: 600 }}>{s.display_name?.split(" ")[0]}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bottom nav */}
      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: "480px", background: "rgba(10,8,20,0.9)", borderTop: "1px solid rgba(255,255,255,0.07)", backdropFilter: "blur(20px)", display: "flex", padding: "10px 0 20px" }}>
        {[{ icon: "🏠", label: "Home", path: "/home" },{ icon: "💬", label: "Chat", path: "/chat" },{ icon: "📖", label: "Stories", path: "/stories" },{ icon: "👤", label: "Profile", path: "/profile" }].map(({ icon, label, path }) => (
          <button key={label} onClick={() => router.push(path)} style={{ flex: 1, background: "none", border: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: "3px", cursor: "pointer", color: path === "/stories" ? "#8b5cf6" : "#6b7280" }}>
            <span style={{ fontSize: "22px" }}>{icon}</span>
            <span style={{ fontSize: "10px", fontFamily: "'Sora',sans-serif" }}>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
