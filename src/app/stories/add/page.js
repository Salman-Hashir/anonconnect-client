"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import api from "../../../lib/api";
import toast from "react-hot-toast";

export default function AddStoryPage() {
  const router = useRouter();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handlePost = async () => {
    if (!file) return toast.error("Pick a photo or video first");
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("media", file);
      if (caption) fd.append("caption", caption);
      await api.post("/stories", fd);
      toast.success("Story posted! 🎉");
      router.push("/stories");
    } catch {
      toast.error("Failed to post story");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen mesh-bg" style={{ fontFamily: "'Sora',sans-serif" }}>
      <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: "12px" }}>
        <button onClick={() => router.back()} style={{ background: "none", border: "none", color: "#9ca3af", fontSize: "20px", cursor: "pointer" }}>←</button>
        <span style={{ fontWeight: 700, fontSize: "16px" }}>New Story</span>
      </div>

      {preview ? (
        <div style={{ position: "relative" }}>
          <div style={{ height: "480px", overflow: "hidden", margin: "0 20px", borderRadius: "20px" }}>
            {file?.type.startsWith("video") ? (
              <video src={preview} style={{ width: "100%", height: "100%", objectFit: "cover" }} autoPlay loop muted />
            ) : (
              <img src={preview} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            )}
          </div>
          <button onClick={() => { setFile(null); setPreview(null); }} style={{ position: "absolute", top: "28px", right: "28px", width: "32px", height: "32px", borderRadius: "50%", background: "rgba(0,0,0,0.6)", border: "none", color: "white", fontSize: "16px", cursor: "pointer" }}>✕</button>
        </div>
      ) : (
        <div onClick={() => fileRef.current?.click()} style={{ margin: "0 20px", height: "400px", border: "2px dashed rgba(139,92,246,0.4)", borderRadius: "20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", gap: "12px", background: "rgba(139,92,246,0.04)" }}>
          <div style={{ fontSize: "48px" }}>📸</div>
          <div style={{ fontWeight: 700, fontSize: "16px" }}>Tap to add photo or video</div>
          <div style={{ color: "#6b7280", fontSize: "13px" }}>Disappears after 24 hours</div>
        </div>
      )}
      <input ref={fileRef} type="file" accept="image/*,video/*" style={{ display: "none" }} onChange={handleFile} />

      <div style={{ padding: "20px" }}>
        <input placeholder="Add a caption..." value={caption} onChange={e => setCaption(e.target.value)} style={{ marginBottom: "16px" }} />
        <button className="btn-primary" onClick={handlePost} disabled={loading || !file}>
          {loading ? "Posting..." : "📖 Share story"}
        </button>
      </div>
    </div>
  );
}
