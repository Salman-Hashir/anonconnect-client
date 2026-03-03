"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "../../store";
import { useSocket } from "../../hooks/useSocket";
import api from "../../lib/api";
import toast from "react-hot-toast";

const YT_API_KEY = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY || "";

async function fetchYouTubeTrending() {
  if (!YT_API_KEY) return getMockVideos();
  try {
    const res = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&chart=mostPopular&maxResults=12&regionCode=US&key=${YT_API_KEY}`);
    const data = await res.json();
    return (data.items || []).map((v) => ({ id: v.id, title: v.snippet.title, channel: v.snippet.channelTitle, thumbnail: v.snippet.thumbnails?.high?.url || v.snippet.thumbnails?.medium?.url, views: formatViews(v.statistics?.viewCount) }));
  } catch { return getMockVideos(); }
}

async function searchYouTube(query) {
  if (!YT_API_KEY) return getMockSearchResults(query);
  try {
    const res = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=12&key=${YT_API_KEY}`);
    const data = await res.json();
    return (data.items || []).map((v) => ({ id: v.id.videoId, title: v.snippet.title, channel: v.snippet.channelTitle, thumbnail: v.snippet.thumbnails?.high?.url || v.snippet.thumbnails?.medium?.url, views: "" }));
  } catch { return getMockSearchResults(query); }
}

function formatViews(n) {
  if (!n) return "";
  const num = parseInt(n);
  if (num >= 1e9) return (num / 1e9).toFixed(1) + "B views";
  if (num >= 1e6) return (num / 1e6).toFixed(1) + "M views";
  if (num >= 1e3) return (num / 1e3).toFixed(1) + "K views";
  return num + " views";
}

function getMockVideos() {
  return [
    { id: "dQw4w9WgXcQ", title: "Rick Astley - Never Gonna Give You Up", channel: "Rick Astley", thumbnail: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg", views: "1.4B views" },
    { id: "9bZkp7q19f0", title: "PSY - GANGNAM STYLE", channel: "officialpsy", thumbnail: "https://i.ytimg.com/vi/9bZkp7q19f0/hqdefault.jpg", views: "4.9B views" },
    { id: "kJQP7kiw5Fk", title: "Luis Fonsi - Despacito", channel: "Luis Fonsi", thumbnail: "https://i.ytimg.com/vi/kJQP7kiw5Fk/hqdefault.jpg", views: "8.2B views" },
    { id: "OPf0YbXqDm0", title: "Mark Ronson - Uptown Funk", channel: "MarkRonsonVEVO", thumbnail: "https://i.ytimg.com/vi/OPf0YbXqDm0/hqdefault.jpg", views: "4.9B views" },
    { id: "RgKAFK5djSk", title: "Wiz Khalifa - See You Again", channel: "WizKhalifaVEVO", thumbnail: "https://i.ytimg.com/vi/RgKAFK5djSk/hqdefault.jpg", views: "6.1B views" },
    { id: "JGwWNGJdvx8", title: "Ed Sheeran - Shape of You", channel: "Ed Sheeran", thumbnail: "https://i.ytimg.com/vi/JGwWNGJdvx8/hqdefault.jpg", views: "5.9B views" },
  ];
}

function getMockSearchResults(q) {
  return [
    { id: "dQw4w9WgXcQ", title: `"${q}" - Top Result`, channel: "YouTube Music", thumbnail: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg", views: "" },
    { id: "9bZkp7q19f0", title: `"${q}" - Official Video`, channel: "YouTube Music", thumbnail: "https://i.ytimg.com/vi/9bZkp7q19f0/hqdefault.jpg", views: "" },
    { id: "kJQP7kiw5Fk", title: `"${q}" - Lyrics`, channel: "YouTube Music", thumbnail: "https://i.ytimg.com/vi/kJQP7kiw5Fk/hqdefault.jpg", views: "" },
  ];
}

/* ── Sub-components ────────────────────────────────────────────────────── */

function MusicPlayerBar({ track, onClose }) {
  if (!track) return null;
  return (
    <div style={{ position: "fixed", bottom: "64px", left: "50%", transform: "translateX(-50%)", width: "calc(100% - 32px)", maxWidth: "760px", background: "rgba(14,12,30,0.97)", border: "1px solid rgba(139,92,246,0.4)", borderRadius: "16px", padding: "10px 14px", zIndex: 50, backdropFilter: "blur(20px)", display: "flex", alignItems: "center", gap: "10px", boxShadow: "0 -4px 30px rgba(139,92,246,0.2)" }}>
      <img src={track.thumbnail} style={{ width: "40px", height: "40px", borderRadius: "8px", objectFit: "cover" }} alt="" />
      <div style={{ flex: 1, overflow: "hidden" }}>
        <div style={{ fontSize: "12px", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{track.title}</div>
        <div style={{ fontSize: "11px", color: "#8b5cf6" }}>{track.channel}</div>
      </div>
      <a href={`https://www.youtube.com/watch?v=${track.id}`} target="_blank" rel="noreferrer" style={{ padding: "6px 14px", borderRadius: "20px", background: "linear-gradient(135deg,#8b5cf6,#ec4899)", fontSize: "12px", fontWeight: 700, color: "#fff", textDecoration: "none", whiteSpace: "nowrap" }}>▶ Play</a>
      <button onClick={onClose} style={{ background: "none", border: "none", color: "#6b7280", fontSize: "18px", cursor: "pointer" }}>✕</button>
    </div>
  );
}

function VideoModal({ video, onClose }) {
  if (!video) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.92)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }} onClick={onClose}>
      <div style={{ width: "100%", maxWidth: "720px" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <div style={{ flex: 1, fontSize: "15px", fontWeight: 700, paddingRight: "12px", lineHeight: 1.3 }}>{video.title}</div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", width: "36px", height: "36px", borderRadius: "50%", fontSize: "18px", cursor: "pointer", flexShrink: 0 }}>✕</button>
        </div>
        <div style={{ position: "relative", paddingBottom: "56.25%", borderRadius: "16px", overflow: "hidden", background: "#000" }}>
          <iframe src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: "none" }} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        </div>
        <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
          <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer" style={{ flex: 1, padding: "12px", borderRadius: "12px", background: "rgba(255,255,255,0.08)", color: "#e5e7eb", fontSize: "14px", textAlign: "center", textDecoration: "none", fontWeight: 600 }}>🔗 Open YouTube</a>
          <a href={`https://www.y2mate.com/youtube/${video.id}`} target="_blank" rel="noreferrer" style={{ flex: 1, padding: "12px", borderRadius: "12px", background: "rgba(139,92,246,0.15)", color: "#a78bfa", fontSize: "14px", textAlign: "center", textDecoration: "none", fontWeight: 600 }}>⬇️ Download</a>
        </div>
      </div>
    </div>
  );
}

function MusicSearchModal({ onClose, onSelect }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const search = async () => {
    if (!query.trim()) return;
    setLoading(true);
    const res = await searchYouTube(query + " music");
    setResults(res);
    setLoading(false);
  };
  return (
    <div className="modal-sheet" onClick={onClose}>
      <div style={{ background: "rgba(14,12,30,0.99)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: "24px", padding: "20px", maxHeight: "80vh", overflow: "hidden", display: "flex", flexDirection: "column", marginTop: "auto", width: "100%", maxWidth: "520px" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
          <span style={{ fontWeight: 800, fontSize: "16px" }}>🎵 Search Music</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#9ca3af", fontSize: "18px", cursor: "pointer" }}>✕</button>
        </div>
        <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
          <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && search()} placeholder="Search songs, artists..." style={{ flex: 1, padding: "10px 14px", borderRadius: "12px" }} />
          <button onClick={search} style={{ padding: "10px 20px", borderRadius: "12px", background: "linear-gradient(135deg,#8b5cf6,#ec4899)", border: "none", color: "#fff", fontWeight: 700, cursor: "pointer", fontFamily: "'Sora',sans-serif", whiteSpace: "nowrap" }}>{loading ? "..." : "Search"}</button>
        </div>
        <div style={{ overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
          {results.map(v => (
            <div key={v.id} onClick={() => { onSelect(v); onClose(); }} style={{ display: "flex", gap: "10px", alignItems: "center", padding: "10px", borderRadius: "12px", background: "rgba(255,255,255,0.05)", cursor: "pointer", border: "1px solid rgba(255,255,255,0.06)" }}>
              <img src={v.thumbnail} style={{ width: "56px", height: "40px", borderRadius: "8px", objectFit: "cover", flexShrink: 0 }} alt="" />
              <div style={{ flex: 1, overflow: "hidden" }}>
                <div style={{ fontSize: "13px", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{v.title}</div>
                <div style={{ fontSize: "11px", color: "#8b5cf6" }}>{v.channel}</div>
              </div>
              <span style={{ fontSize: "18px" }}>▶</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Panel components for desktop dashboard ──────────────────────────────── */

function LeftPanel({ user, router, onlineCount, waitingCount, stories, matchPrefs, setMatchPrefs, showFilters, setShowFilters, findMatch }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* User profile card */}
      <div className="card" style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <div style={{ width: "52px", height: "52px", borderRadius: "50%", overflow: "hidden", border: "2px solid rgba(139,92,246,0.5)", flexShrink: 0, background: "rgba(139,92,246,0.1)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} onClick={() => router.push("/profile")}>
          {user.avatar_url ? <img src={user.avatar_url} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: "22px" }}>👤</span>}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: "15px" }}>{user.display_name || "Anonymous"}</div>
          <div style={{ fontSize: "12px", color: user.is_premium ? "#fbbf24" : "#6b7280" }}>{user.is_premium ? "⭐ Premium" : "Free account"}</div>
        </div>
        <button onClick={() => router.push("/profile")} style={{ padding: "6px 12px", borderRadius: "10px", background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)", color: "#a78bfa", fontSize: "12px", cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>Edit</button>
      </div>

      {/* Stats */}
      <div className="card">
        <div style={{ fontSize: "11px", fontWeight: 700, color: "#6b7280", marginBottom: "14px", letterSpacing: "0.08em" }}>LIVE STATS</div>
        <div className="stats-bar">
          {[{ label: "Online", value: onlineCount || "...", color: "#22c55e" }, { label: "Waiting", value: waitingCount || "0", color: "#f59e0b" }, { label: "Active chats", value: Math.max(0, Math.floor((onlineCount - waitingCount) / 2)) || "...", color: "#8b5cf6" }].map(({ label, value, color }) => (
            <div key={label} style={{ textAlign: "center" }}>
              <div style={{ fontSize: "22px", fontWeight: 800, color }}>{value}</div>
              <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px" }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Find match */}
      <div className="card" style={{ textAlign: "center" }}>
        <div style={{ position: "relative", display: "inline-flex", marginBottom: "16px" }}>
          <div style={{ position: "absolute", inset: "-12px", borderRadius: "50%", border: "2px solid rgba(139,92,246,0.2)", animation: "pulse-ring 2s ease-out infinite" }} />
          <div style={{ position: "absolute", inset: "-24px", borderRadius: "50%", border: "2px solid rgba(139,92,246,0.1)", animation: "pulse-ring 2s ease-out infinite 0.5s" }} />
          <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: "linear-gradient(135deg,#8b5cf6,#ec4899)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "32px", boxShadow: "0 0 40px rgba(139,92,246,0.5)", cursor: "pointer" }} onClick={findMatch}>🎲</div>
        </div>
        <h2 style={{ fontSize: "16px", fontWeight: 800, marginBottom: "6px" }}>Meet someone new</h2>
        <p style={{ color: "#6b7280", fontSize: "12px", marginBottom: "16px" }}>Matched anonymously in seconds</p>
        <button className="btn-primary" onClick={findMatch} style={{ fontSize: "14px", padding: "13px" }}>🎲 Find a Stranger</button>
        <button onClick={() => setShowFilters(f => !f)} style={{ display: "block", margin: "10px auto 0", background: "none", border: "none", color: user.is_premium ? "#a78bfa" : "#4b5563", fontSize: "12px", cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>
          {showFilters ? "▲ Hide filters" : "⚙️ Preferences"} {!user.is_premium && <span style={{ background: "rgba(236,72,153,0.15)", color: "#f9a8d4", borderRadius: "10px", padding: "2px 8px", fontSize: "10px", marginLeft: "4px" }}>PRO</span>}
        </button>
        {showFilters && (
          <div style={{ marginTop: "12px" }}>
            <div style={{ display: "flex", gap: "6px", justifyContent: "center", flexWrap: "wrap" }}>
              {["Any", "Male", "Female", "Other"].map(g => (
                <button key={g} onClick={() => user.is_premium ? setMatchPrefs(p => ({ ...p, gender: g === "Any" ? "" : g.toLowerCase() })) : router.push("/premium")}
                  style={{ padding: "5px 12px", borderRadius: "20px", border: `1px solid ${matchPrefs.gender === (g === "Any" ? "" : g.toLowerCase()) ? "rgba(139,92,246,0.6)" : "rgba(255,255,255,0.1)"}`, background: matchPrefs.gender === (g === "Any" ? "" : g.toLowerCase()) ? "rgba(139,92,246,0.2)" : "transparent", color: "#9ca3af", fontSize: "12px", cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>{g}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="card">
        <div style={{ fontSize: "11px", fontWeight: 700, color: "#6b7280", marginBottom: "12px", letterSpacing: "0.08em" }}>QUICK ACTIONS</div>
        <div className="quick-grid">
          {[{ icon: "⭐", label: "Premium", sub: "Unlock all", color: "#f59e0b", action: "/premium" }, { icon: "📖", label: "Stories", sub: "Share moment", color: "#ec4899", action: "/stories/add" }, { icon: "👤", label: "Profile", sub: "Edit & view", color: "#8b5cf6", action: "/profile" }, { icon: "⚙️", label: "Settings", sub: "Account", color: "#6b7280", action: "/settings" }].map(({ icon, label, sub, color, action }) => (
            <div key={label} onClick={() => router.push(action)} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", cursor: "pointer" }}>
              <span style={{ fontSize: "20px" }}>{icon}</span>
              <div>
                <div style={{ fontSize: "13px", fontWeight: 700 }}>{label}</div>
                <div style={{ fontSize: "11px", color: "#6b7280" }}>{sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CenterPanel({ stories, router, videos, videosLoading, loadVideos, activeTab, setActiveTab, musicVideos, musicLoading, currentTrack, setCurrentTrack, setShowMusicSearch, setActiveVideo, loadMusicVideos }) {
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === "music") loadMusicVideos();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* Stories */}
      {stories.length > 0 && (
        <div className="card">
          <div style={{ fontSize: "11px", fontWeight: 700, color: "#6b7280", marginBottom: "14px", letterSpacing: "0.08em" }}>STORIES</div>
          <div style={{ display: "flex", gap: "12px", overflowX: "auto", scrollbarWidth: "none", paddingBottom: "4px" }}>
            <div onClick={() => router.push("/stories/add")} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", flexShrink: 0, cursor: "pointer" }}>
              <div style={{ width: "52px", height: "52px", borderRadius: "50%", background: "rgba(139,92,246,0.15)", border: "2px dashed rgba(139,92,246,0.4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>+</div>
              <span style={{ fontSize: "10px", color: "#6b7280" }}>Add</span>
            </div>
            {stories.slice(0, 12).map(s => (
              <div key={s.id} onClick={() => router.push(`/stories/${s.id}`)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", flexShrink: 0, cursor: "pointer" }}>
                <div style={{ width: "52px", height: "52px", borderRadius: "50%", background: "linear-gradient(135deg,#8b5cf6,#ec4899)", padding: "2px" }}>
                  <div style={{ width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", border: "2px solid #07060f" }}>
                    {s.avatar_url ? <img src={s.avatar_url} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ width: "100%", height: "100%", background: "#141228", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>👤</div>}
                  </div>
                </div>
                <span style={{ fontSize: "10px", color: "#9ca3af", maxWidth: "52px", textAlign: "center", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.display_name?.split(" ")[0]}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Video / Music tabs */}
      <div className="card">
        <div style={{ display: "flex", gap: "8px", marginBottom: "16px", alignItems: "center" }}>
          <div style={{ flex: 1, display: "flex", background: "rgba(255,255,255,0.05)", borderRadius: "12px", padding: "3px" }}>
            {[{ key: "trending", label: "🎬 Videos" }, { key: "music", label: "🎵 Music" }].map(tab => (
              <button key={tab.key} onClick={() => handleTabChange(tab.key)}
                style={{ flex: 1, padding: "8px", borderRadius: "10px", border: "none", cursor: "pointer", fontFamily: "'Sora',sans-serif", fontWeight: 700, fontSize: "13px", transition: "all 0.2s", background: activeTab === tab.key ? "linear-gradient(135deg,#8b5cf6,#ec4899)" : "transparent", color: activeTab === tab.key ? "#fff" : "#6b7280" }}>
                {tab.label}
              </button>
            ))}
          </div>
          {activeTab === "trending" && <button onClick={loadVideos} style={{ padding: "8px 12px", borderRadius: "10px", background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)", color: "#a78bfa", fontSize: "12px", cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>↻</button>}
          {activeTab === "music" && <button onClick={() => setShowMusicSearch(true)} style={{ padding: "8px 14px", borderRadius: "12px", background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)", color: "#a78bfa", fontSize: "12px", fontWeight: 700, cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>🔍 Search</button>}
        </div>

        {activeTab === "trending" && (
          videosLoading ? (
            <div className="video-grid">{[1,2,3,4].map(i => <div key={i} style={{ background: "rgba(255,255,255,0.05)", borderRadius: "14px", height: "130px" }} />)}</div>
          ) : (
            <div className="video-grid">
              {videos.map(v => (
                <div key={v.id} onClick={() => setActiveVideo(v)} style={{ borderRadius: "14px", overflow: "hidden", background: "rgba(14,12,26,0.8)", border: "1px solid rgba(255,255,255,0.06)", cursor: "pointer" }}>
                  <div style={{ position: "relative" }}>
                    <img src={v.thumbnail} style={{ width: "100%", height: "90px", objectFit: "cover", display: "block" }} alt="" />
                    <div style={{ position: "absolute", top: "6px", right: "6px", background: "rgba(0,0,0,0.7)", borderRadius: "6px", padding: "2px 6px", fontSize: "10px", color: "#fff" }}>▶</div>
                  </div>
                  <div style={{ padding: "8px 10px 10px" }}>
                    <div style={{ fontSize: "11px", fontWeight: 700, lineHeight: 1.3, marginBottom: "3px", overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{v.title}</div>
                    <div style={{ fontSize: "10px", color: "#6b7280" }}>{v.views}</div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {activeTab === "music" && (
          musicLoading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>{[1,2,3].map(i => <div key={i} style={{ background: "rgba(255,255,255,0.05)", borderRadius: "12px", height: "64px" }} />)}</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {musicVideos.map((v, idx) => (
                <div key={v.id} style={{ display: "flex", gap: "12px", alignItems: "center", padding: "10px 12px", borderRadius: "14px", background: currentTrack?.id === v.id ? "rgba(139,92,246,0.15)" : "rgba(14,12,26,0.6)", border: `1px solid ${currentTrack?.id === v.id ? "rgba(139,92,246,0.4)" : "rgba(255,255,255,0.06)"}`, cursor: "pointer" }} onClick={() => setCurrentTrack(v)}>
                  <div style={{ width: "22px", fontSize: "12px", color: "#6b7280", textAlign: "center", flexShrink: 0, fontWeight: 700 }}>{idx + 1}</div>
                  <img src={v.thumbnail} style={{ width: "44px", height: "44px", borderRadius: "8px", objectFit: "cover", flexShrink: 0 }} alt="" />
                  <div style={{ flex: 1, overflow: "hidden" }}>
                    <div style={{ fontSize: "13px", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{v.title}</div>
                    <div style={{ fontSize: "11px", color: "#8b5cf6" }}>{v.channel}</div>
                  </div>
                  <div style={{ fontSize: "20px" }}>{currentTrack?.id === v.id ? "🎵" : "▶"}</div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}

function RightPanel({ router, onlineCount, waitingCount }) {
  const tips = ["🎬 Watch YouTube together with your match!", "🎮 Play Tic-Tac-Toe with strangers", "🌍 Translate messages in 15 languages", "📊 Send live polls to your match", "🎭 Try Truth or Dare with a stranger"];
  const [tip, setTip] = useState(0);
  useEffect(() => { const t = setInterval(() => setTip(p => (p + 1) % tips.length), 4000); return () => clearInterval(t); }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* Feature spotlight */}
      <div className="card" style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.15), rgba(236,72,153,0.1))", border: "1px solid rgba(139,92,246,0.25)" }}>
        <div style={{ fontSize: "11px", fontWeight: 700, color: "#8b5cf6", marginBottom: "12px", letterSpacing: "0.08em" }}>✨ FEATURES</div>
        <div style={{ fontSize: "14px", fontWeight: 600, lineHeight: 1.5, minHeight: "44px", transition: "opacity 0.3s" }}>{tips[tip]}</div>
        <div style={{ display: "flex", gap: "4px", marginTop: "12px" }}>
          {tips.map((_, i) => <div key={i} style={{ width: i === tip ? "20px" : "6px", height: "6px", borderRadius: "3px", background: i === tip ? "#8b5cf6" : "rgba(255,255,255,0.2)", transition: "all 0.3s" }} />)}
        </div>
      </div>

      {/* Start chat CTA */}
      <div className="card" style={{ textAlign: "center" }}>
        <div style={{ fontSize: "36px", marginBottom: "12px" }}>💬</div>
        <div style={{ fontWeight: 700, fontSize: "15px", marginBottom: "6px" }}>Start Chatting</div>
        <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "16px" }}>{onlineCount || "..."} people online right now</div>
        <button className="btn-primary" onClick={() => router.push("/chat")} style={{ fontSize: "13px", padding: "12px" }}>Start Chat →</button>
      </div>

      {/* Activity feed placeholder */}
      <div className="card">
        <div style={{ fontSize: "11px", fontWeight: 700, color: "#6b7280", marginBottom: "12px", letterSpacing: "0.08em" }}>🔥 ACTIVITY</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {[
            { icon: "💬", text: "2 strangers just matched", time: "just now" },
            { icon: "🎬", text: "Watch Together session started", time: "1m ago" },
            { icon: "🎮", text: "Tic-Tac-Toe game in progress", time: "2m ago" },
            { icon: "📊", text: "New poll created in chat", time: "3m ago" },
          ].map((a, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "10px", background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", flexShrink: 0 }}>{a.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "12px", fontWeight: 600 }}>{a.text}</div>
                <div style={{ fontSize: "10px", color: "#6b7280" }}>{a.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Premium upsell */}
      {true && (
        <div className="card" style={{ background: "linear-gradient(135deg, rgba(245,158,11,0.12), rgba(236,72,153,0.08))", border: "1px solid rgba(245,158,11,0.25)", textAlign: "center" }}>
          <div style={{ fontSize: "28px", marginBottom: "8px" }}>⭐</div>
          <div style={{ fontWeight: 800, fontSize: "15px", marginBottom: "6px" }}>Go Premium</div>
          <div style={{ fontSize: "12px", color: "#9ca3af", marginBottom: "14px" }}>Gender filter · Priority match · Badge</div>
          <button onClick={() => router.push("/premium")} style={{ width: "100%", padding: "11px", borderRadius: "14px", background: "linear-gradient(135deg,#f59e0b,#ec4899)", border: "none", color: "#fff", fontWeight: 700, fontSize: "13px", cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>Upgrade →</button>
        </div>
      )}
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function HomePage() {
  const router = useRouter();
  const { user, token, onlineCount, waitingCount } = useStore();
  const socket = useSocket();
  const [stories, setStories] = useState([]);
  const [matchPrefs, setMatchPrefs] = useState({ gender: "" });
  const [showFilters, setShowFilters] = useState(false);

  const [videos, setVideos] = useState([]);
  const [videosLoading, setVideosLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState(null);
  const [activeTab, setActiveTab] = useState("trending");

  const [currentTrack, setCurrentTrack] = useState(null);
  const [showMusicSearch, setShowMusicSearch] = useState(false);
  const [musicVideos, setMusicVideos] = useState([]);
  const [musicLoading, setMusicLoading] = useState(false);

  useEffect(() => {
    if (!token) router.replace("/");
    loadStories();
    loadVideos();
  }, [token]);

  const loadStories = async () => { try { const { data } = await api.get("/stories"); setStories(data); } catch {} };
  const loadVideos = async () => { setVideosLoading(true); const v = await fetchYouTubeTrending(); setVideos(v); setVideosLoading(false); };
  const loadMusicVideos = async () => {
    if (musicVideos.length > 0) return;
    setMusicLoading(true);
    const r = await searchYouTube("top hits 2024 music");
    setMusicVideos(r);
    setMusicLoading(false);
  };

  const findMatch = () => {
    if (!socket) return toast.error("Connecting...");
    router.push("/chat");
    socket.emit("find_match", matchPrefs);
  };

  if (!user) return null;

  /* shared props for panels */
  const centerProps = { stories, router, videos, videosLoading, loadVideos, activeTab, setActiveTab, musicVideos, musicLoading, currentTrack, setCurrentTrack, setShowMusicSearch, setActiveVideo, loadMusicVideos };
  const leftProps = { user, router, onlineCount, waitingCount, stories, matchPrefs, setMatchPrefs, showFilters, setShowFilters, findMatch };
  const rightProps = { router, onlineCount, waitingCount };

  return (
    <div className="min-h-screen mesh-bg" style={{ fontFamily: "'Sora', sans-serif", paddingBottom: "100px" }}>

      {/* ── Top bar ── */}
      <div className="top-bar">
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ width: "30px", height: "30px", borderRadius: "9px", background: "linear-gradient(135deg,#8b5cf6,#ec4899)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>💫</div>
          <span style={{ fontWeight: 800, fontSize: "17px" }}>AnonConnect</span>
        </div>
        {/* Desktop: extra top bar actions */}
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: "20px", padding: "5px 12px" }}>
            <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#22c55e" }} />
            <span style={{ fontSize: "12px", color: "#86efac", fontWeight: 600 }}>{onlineCount || "..."} online</span>
          </div>
          <button onClick={() => router.push("/profile")} style={{ width: "36px", height: "36px", borderRadius: "50%", overflow: "hidden", border: "2px solid rgba(139,92,246,0.4)", background: "rgba(139,92,246,0.1)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            {user.avatar_url ? <img src={user.avatar_url} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: "16px" }}>👤</span>}
          </button>
        </div>
      </div>

      {/* ── Mobile / Tablet layout (< 1024px) ── */}
      <div style={{ display: "block" }} className="desktop-hidden">
        <div style={{ padding: "0 16px" }}>

          {/* Stats */}
          <div style={{ margin: "12px 0 16px", background: "rgba(20,18,40,0.6)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "16px", padding: "14px 16px", display: "flex", justifyContent: "space-around" }}>
            {[{ label: "Online", value: onlineCount || "...", color: "#22c55e" }, { label: "Waiting", value: waitingCount || "0", color: "#f59e0b" }, { label: "Active chats", value: Math.max(0, Math.floor((onlineCount - waitingCount) / 2)) || "...", color: "#8b5cf6" }].map(({ label, value, color }) => (
              <div key={label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: "20px", fontWeight: 800, color }}>{value}</div>
                <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px" }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Stories */}
          {stories.length > 0 && (
            <div style={{ marginBottom: "16px" }}>
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#9ca3af", marginBottom: "10px", letterSpacing: "0.08em" }}>STORIES</div>
              <div style={{ display: "flex", gap: "12px", overflowX: "auto", scrollbarWidth: "none" }}>
                <div onClick={() => router.push("/stories/add")} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", flexShrink: 0, cursor: "pointer" }}>
                  <div style={{ width: "58px", height: "58px", borderRadius: "50%", background: "rgba(139,92,246,0.15)", border: "2px dashed rgba(139,92,246,0.4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px" }}>+</div>
                  <span style={{ fontSize: "11px", color: "#6b7280" }}>Add</span>
                </div>
                {stories.slice(0, 10).map(s => (
                  <div key={s.id} onClick={() => router.push(`/stories/${s.id}`)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", flexShrink: 0, cursor: "pointer" }}>
                    <div style={{ width: "58px", height: "58px", borderRadius: "50%", background: "linear-gradient(135deg,#8b5cf6,#ec4899)", padding: "2px" }}>
                      <div style={{ width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", border: "2px solid #07060f" }}>
                        {s.avatar_url ? <img src={s.avatar_url} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ width: "100%", height: "100%", background: "#141228", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>👤</div>}
                      </div>
                    </div>
                    <span style={{ fontSize: "11px", color: "#9ca3af", maxWidth: "58px", textAlign: "center", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.display_name?.split(" ")[0]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Find match */}
          <div style={{ background: "rgba(20,18,40,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "24px", padding: "24px 20px", textAlign: "center", marginBottom: "16px" }}>
            <div style={{ position: "relative", display: "inline-flex", marginBottom: "18px" }}>
              <div style={{ position: "absolute", inset: "-12px", borderRadius: "50%", border: "2px solid rgba(139,92,246,0.2)", animation: "pulse-ring 2s ease-out infinite" }} />
              <div style={{ position: "absolute", inset: "-24px", borderRadius: "50%", border: "2px solid rgba(139,92,246,0.1)", animation: "pulse-ring 2s ease-out infinite 0.5s" }} />
              <div style={{ width: "86px", height: "86px", borderRadius: "50%", background: "linear-gradient(135deg,#8b5cf6,#ec4899)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "34px", boxShadow: "0 0 40px rgba(139,92,246,0.5)", cursor: "pointer" }} onClick={findMatch}>🎲</div>
            </div>
            <h2 style={{ fontSize: "18px", fontWeight: 800, marginBottom: "6px" }}>Ready to meet someone?</h2>
            <p style={{ color: "#6b7280", fontSize: "13px", marginBottom: "18px" }}>Matched anonymously in seconds</p>
            <button className="btn-primary" onClick={findMatch} style={{ fontSize: "15px", padding: "15px", maxWidth: "280px" }}>🎲 Find a stranger</button>
          </div>

          {/* Video/Music */}
          <div style={{ marginBottom: "16px" }}>
            <div style={{ display: "flex", gap: "8px", marginBottom: "14px", alignItems: "center" }}>
              <div style={{ flex: 1, display: "flex", background: "rgba(255,255,255,0.05)", borderRadius: "12px", padding: "3px" }}>
                {[{ key: "trending", label: "🎬 Videos" }, { key: "music", label: "🎵 Music" }].map(tab => (
                  <button key={tab.key} onClick={() => { setActiveTab(tab.key); if (tab.key === "music") loadMusicVideos(); }}
                    style={{ flex: 1, padding: "8px", borderRadius: "10px", border: "none", cursor: "pointer", fontFamily: "'Sora',sans-serif", fontWeight: 700, fontSize: "13px", transition: "all 0.2s", background: activeTab === tab.key ? "linear-gradient(135deg,#8b5cf6,#ec4899)" : "transparent", color: activeTab === tab.key ? "#fff" : "#6b7280" }}>
                    {tab.label}
                  </button>
                ))}
              </div>
              {activeTab === "music" && <button onClick={() => setShowMusicSearch(true)} style={{ padding: "8px 14px", borderRadius: "12px", background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)", color: "#a78bfa", fontSize: "12px", fontWeight: 700, cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>🔍</button>}
              {activeTab === "trending" && <button onClick={loadVideos} style={{ padding: "8px 12px", borderRadius: "12px", background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)", color: "#a78bfa", fontSize: "12px", cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>↻</button>}
            </div>

            {activeTab === "trending" && (
              videosLoading ? <div className="video-grid">{[1,2,3,4].map(i => <div key={i} style={{ background: "rgba(255,255,255,0.05)", borderRadius: "14px", height: "120px" }} />)}</div>
              : <div className="video-grid">
                  {videos.map(v => (
                    <div key={v.id} onClick={() => setActiveVideo(v)} style={{ borderRadius: "14px", overflow: "hidden", background: "rgba(20,18,40,0.7)", border: "1px solid rgba(255,255,255,0.06)", cursor: "pointer" }}>
                      <div style={{ position: "relative" }}>
                        <img src={v.thumbnail} style={{ width: "100%", height: "88px", objectFit: "cover", display: "block" }} alt="" />
                        <div style={{ position: "absolute", top: "5px", right: "5px", background: "rgba(0,0,0,0.7)", borderRadius: "5px", padding: "2px 5px", fontSize: "9px", color: "#fff" }}>▶</div>
                      </div>
                      <div style={{ padding: "7px 9px 9px" }}>
                        <div style={{ fontSize: "11px", fontWeight: 700, lineHeight: 1.3, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{v.title}</div>
                        <div style={{ fontSize: "10px", color: "#6b7280", marginTop: "2px" }}>{v.views}</div>
                      </div>
                    </div>
                  ))}
                </div>
            )}

            {activeTab === "music" && (
              musicLoading ? <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>{[1,2,3].map(i => <div key={i} style={{ background: "rgba(255,255,255,0.05)", borderRadius: "12px", height: "62px" }} />)}</div>
              : <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {musicVideos.map((v, idx) => (
                    <div key={v.id} style={{ display: "flex", gap: "11px", alignItems: "center", padding: "9px 11px", borderRadius: "13px", background: currentTrack?.id === v.id ? "rgba(139,92,246,0.15)" : "rgba(20,18,40,0.6)", border: `1px solid ${currentTrack?.id === v.id ? "rgba(139,92,246,0.4)" : "rgba(255,255,255,0.06)"}`, cursor: "pointer" }} onClick={() => setCurrentTrack(v)}>
                      <div style={{ width: "20px", fontSize: "11px", color: "#6b7280", textAlign: "center", flexShrink: 0, fontWeight: 700 }}>{idx + 1}</div>
                      <img src={v.thumbnail} style={{ width: "42px", height: "42px", borderRadius: "7px", objectFit: "cover", flexShrink: 0 }} alt="" />
                      <div style={{ flex: 1, overflow: "hidden" }}>
                        <div style={{ fontSize: "12px", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{v.title}</div>
                        <div style={{ fontSize: "10px", color: "#8b5cf6" }}>{v.channel}</div>
                      </div>
                      <div style={{ fontSize: "18px" }}>{currentTrack?.id === v.id ? "🎵" : "▶"}</div>
                    </div>
                  ))}
                </div>
            )}
          </div>

          {/* Quick actions */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "16px" }}>
            {[{ icon: "⭐", label: "Premium", sub: "Unlock all features", action: "/premium" }, { icon: "📖", label: "Stories", sub: "Share your moment", action: "/stories/add" }, { icon: "👤", label: "My profile", sub: "Edit & customize", action: "/profile" }, { icon: "⚙️", label: "Settings", sub: "Account & privacy", action: "/settings" }].map(({ icon, label, sub, action }) => (
              <div key={label} onClick={() => router.push(action)} style={{ background: "rgba(20,18,40,0.6)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "18px", padding: "16px", cursor: "pointer" }}>
                <div style={{ fontSize: "24px", marginBottom: "8px" }}>{icon}</div>
                <div style={{ fontSize: "14px", fontWeight: 700, marginBottom: "3px" }}>{label}</div>
                <div style={{ fontSize: "12px", color: "#6b7280" }}>{sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Desktop dashboard (≥ 1024px) ── */}
      <div className="dashboard-grid" style={{ display: "none" }} id="desktop-dashboard">
        <LeftPanel {...leftProps} />
        <CenterPanel {...centerProps} />
        <RightPanel {...rightProps} />
      </div>

      {/* Bottom nav */}
      <div className="bottom-nav">
        {[{ icon: "🏠", label: "Home", path: "/home" }, { icon: "💬", label: "Chat", path: "/chat" }, { icon: "📖", label: "Stories", path: "/stories" }, { icon: "👤", label: "Profile", path: "/profile" }].map(({ icon, label, path }) => (
          <button key={label} onClick={() => router.push(path)} style={{ flex: 1, background: "none", border: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: "3px", cursor: "pointer", color: path === "/home" ? "#8b5cf6" : "#6b7280" }}>
            <span style={{ fontSize: "22px" }}>{icon}</span>
            <span style={{ fontSize: "10px", fontFamily: "'Sora',sans-serif" }}>{label}</span>
          </button>
        ))}
      </div>

      {/* Modals */}
      {activeVideo && <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />}
      {showMusicSearch && <MusicSearchModal onClose={() => setShowMusicSearch(false)} onSelect={setCurrentTrack} />}
      <MusicPlayerBar track={currentTrack} onClose={() => setCurrentTrack(null)} />

      {/* Responsive JS toggle for desktop dashboard */}
      <style>{`
        @media (min-width: 1024px) {
          .desktop-hidden { display: none !important; }
          #desktop-dashboard { display: grid !important; }
        }
        @media (min-width: 640px) and (max-width: 1023px) {
          .desktop-hidden { padding: 0 24px; }
        }
      `}</style>
    </div>
  );
}
