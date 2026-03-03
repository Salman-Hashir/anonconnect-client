"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "../../store";
import { useSocket, getSocket } from "../../hooks/useSocket";
import api from "../../lib/api";
import toast from "react-hot-toast";
import SimplePeer from "simple-peer";

const YT_API_KEY = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY || "";

async function searchYouTube(query) {
  if (!YT_API_KEY) return getMockYT(query);
  try {
    const res = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=6&key=${YT_API_KEY}`);
    const data = await res.json();
    return (data.items || []).map(v => ({ id: v.id.videoId, title: v.snippet.title, channel: v.snippet.channelTitle, thumbnail: v.snippet.thumbnails?.medium?.url }));
  } catch { return getMockYT(query); }
}

function getMockYT(q) {
  return [
    { id: "dQw4w9WgXcQ", title: `"${q}" - Result 1`, channel: "YouTube", thumbnail: "https://i.ytimg.com/vi/dQw4w9WgXcQ/mqdefault.jpg" },
    { id: "9bZkp7q19f0", title: `"${q}" - Result 2`, channel: "YouTube", thumbnail: "https://i.ytimg.com/vi/9bZkp7q19f0/mqdefault.jpg" },
    { id: "kJQP7kiw5Fk", title: `"${q}" - Result 3`, channel: "YouTube", thumbnail: "https://i.ytimg.com/vi/kJQP7kiw5Fk/mqdefault.jpg" },
  ];
}

// Translation using MyMemory free API (no key needed)
async function translateText(text, targetLang) {
  try {
    const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=auto|${targetLang}`);
    const data = await res.json();
    return data.responseData?.translatedText || text;
  } catch { return text; }
}

const LANGUAGES = [
  { code: "en", label: "English 🇺🇸" }, { code: "es", label: "Spanish 🇪🇸" },
  { code: "fr", label: "French 🇫🇷" }, { code: "de", label: "German 🇩🇪" },
  { code: "ar", label: "Arabic 🇸🇦" }, { code: "hi", label: "Hindi 🇮🇳" },
  { code: "ml", label: "Malayalam 🇮🇳" }, { code: "ta", label: "Tamil 🇮🇳" },
  { code: "zh", label: "Chinese 🇨🇳" }, { code: "ja", label: "Japanese 🇯🇵" },
  { code: "ko", label: "Korean 🇰🇷" }, { code: "pt", label: "Portuguese 🇧🇷" },
  { code: "ru", label: "Russian 🇷🇺" }, { code: "tr", label: "Turkish 🇹🇷" },
  { code: "it", label: "Italian 🇮🇹" },
];

// ── Watch Together Modal ──────────────────────────────────────────────────
function WatchTogetherModal({ onClose, socket, stranger }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeVideoId, setActiveVideoId] = useState(null);

  useEffect(() => {
    if (!socket) return;
    socket.on("watch_together_start", ({ videoId }) => setActiveVideoId(videoId));
    return () => socket.off("watch_together_start");
  }, [socket]);

  const search = async () => {
    if (!query.trim()) return;
    setLoading(true);
    const res = await searchYouTube(query);
    setResults(res);
    setLoading(false);
  };

  const startWatching = (videoId) => {
    setActiveVideoId(videoId);
    socket?.emit("watch_together", { videoId });
  };

  if (activeVideoId) {
    return (
      <div style={{ position: "fixed", inset: 0, background: "#07060f", zIndex: 200, display: "flex", flexDirection: "column", fontFamily: "'Sora',sans-serif" }}>
        <div style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <button onClick={() => setActiveVideoId(null)} style={{ background: "none", border: "none", color: "#9ca3af", fontSize: "20px", cursor: "pointer" }}>←</button>
          <span style={{ fontWeight: 700, fontSize: "14px" }}>🎬 Watch Together</span>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "6px", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: "20px", padding: "4px 10px" }}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#22c55e" }} />
            <span style={{ fontSize: "11px", color: "#86efac" }}>Synced</span>
          </div>
        </div>
        <div style={{ position: "relative", paddingBottom: "56.25%", background: "#000" }}>
          <iframe src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1&rel=0`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: "none" }} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", color: "#6b7280", fontSize: "13px", textAlign: "center" }}>
          <div>
            <div style={{ fontSize: "32px", marginBottom: "12px" }}>🎬</div>
            Both of you are watching together!<br/>
            <span style={{ fontSize: "12px" }}>Go back to chat to also message each other</span>
          </div>
        </div>
        <button onClick={onClose} style={{ margin: "0 20px 20px", padding: "14px", borderRadius: "14px", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", color: "#e5e7eb", fontSize: "14px", fontWeight: 700, cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>
          ✕ Close Watch Together
        </button>
      </div>
    );
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 100, display: "flex", flexDirection: "column", padding: "20px", fontFamily: "'Sora',sans-serif" }} onClick={onClose}>
      <div style={{ background: "rgba(14,12,30,0.99)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: "24px", padding: "20px", maxHeight: "80vh", overflow: "hidden", display: "flex", flexDirection: "column", marginTop: "auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
          <span style={{ fontWeight: 800, fontSize: "16px" }}>🎬 Watch Together</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#9ca3af", fontSize: "18px", cursor: "pointer" }}>✕</button>
        </div>
        {!stranger && <div style={{ color: "#f59e0b", fontSize: "13px", marginBottom: "12px", textAlign: "center" }}>⚠️ Connect with a stranger first</div>}
        <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
          <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && search()} placeholder="Search YouTube..." style={{ flex: 1, padding: "10px 14px", borderRadius: "12px", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", color: "#e5e7eb", fontSize: "14px", fontFamily: "'Sora',sans-serif" }} />
          <button onClick={search} style={{ padding: "10px 16px", borderRadius: "12px", background: "linear-gradient(135deg,#8b5cf6,#ec4899)", border: "none", color: "#fff", fontWeight: 700, cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>{loading ? "..." : "Search"}</button>
        </div>
        <div style={{ overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
          {results.map(v => (
            <div key={v.id} style={{ display: "flex", gap: "10px", alignItems: "center", padding: "10px", borderRadius: "12px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <img src={v.thumbnail} style={{ width: "64px", height: "44px", borderRadius: "8px", objectFit: "cover", flexShrink: 0 }} alt="" />
              <div style={{ flex: 1, overflow: "hidden" }}>
                <div style={{ fontSize: "12px", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.title}</div>
                <div style={{ fontSize: "11px", color: "#8b5cf6" }}>{v.channel}</div>
              </div>
              <button onClick={() => startWatching(v.id)} disabled={!stranger} style={{ padding: "6px 12px", borderRadius: "10px", background: stranger ? "linear-gradient(135deg,#8b5cf6,#ec4899)" : "rgba(255,255,255,0.1)", border: "none", color: "#fff", fontSize: "12px", fontWeight: 700, cursor: stranger ? "pointer" : "not-allowed", fontFamily: "'Sora',sans-serif", whiteSpace: "nowrap" }}>
                ▶ Watch
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Mini Games ─────────────────────────────────────────────────────────────
function TicTacToe({ socket, stranger, onClose }) {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [myTurn, setMyTurn] = useState(true);
  const [mySymbol] = useState("X");
  const [winner, setWinner] = useState(null);

  useEffect(() => {
    if (!socket) return;
    socket.on("game_move", ({ index, symbol }) => {
      setBoard(prev => { const nb = [...prev]; nb[index] = symbol; return nb; });
      setMyTurn(true);
    });
    socket.on("game_reset", () => { setBoard(Array(9).fill(null)); setWinner(null); setMyTurn(true); });
    return () => { socket.off("game_move"); socket.off("game_reset"); };
  }, [socket]);

  const checkWinner = (b) => {
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (const [a,b2,c] of lines) if (b[a] && b[a] === b[b2] && b[a] === b[c]) return b[a];
    if (b.every(Boolean)) return "draw";
    return null;
  };

  const handleClick = (i) => {
    if (!myTurn || board[i] || winner || !stranger) return;
    const nb = [...board]; nb[i] = mySymbol;
    setBoard(nb);
    setMyTurn(false);
    socket?.emit("game_move", { index: i, symbol: mySymbol });
    const w = checkWinner(nb);
    if (w) setWinner(w);
  };

  const reset = () => { setBoard(Array(9).fill(null)); setWinner(null); setMyTurn(true); socket?.emit("game_reset"); };

  const w = winner || checkWinner(board);

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.9)", zIndex: 100, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Sora',sans-serif", padding: "20px" }}>
      <div style={{ background: "rgba(14,12,30,0.99)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: "24px", padding: "24px", width: "100%", maxWidth: "340px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
          <span style={{ fontWeight: 800, fontSize: "18px" }}>🎮 Tic-Tac-Toe</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#9ca3af", fontSize: "18px", cursor: "pointer" }}>✕</button>
        </div>
        <div style={{ textAlign: "center", marginBottom: "16px", fontSize: "13px", color: w ? (w === "draw" ? "#f59e0b" : "#22c55e") : myTurn ? "#8b5cf6" : "#9ca3af" }}>
          {w ? (w === "draw" ? "It's a draw! 🤝" : w === mySymbol ? "You win! 🎉" : "Stranger wins! 😅") : (myTurn ? "Your turn (X)" : "Stranger's turn (O)...")}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px", marginBottom: "16px" }}>
          {board.map((cell, i) => (
            <button key={i} onClick={() => handleClick(i)} style={{ height: "80px", borderRadius: "14px", background: cell ? "rgba(139,92,246,0.15)" : "rgba(255,255,255,0.05)", border: `1px solid ${cell ? "rgba(139,92,246,0.4)" : "rgba(255,255,255,0.1)"}`, fontSize: "32px", cursor: "pointer", fontWeight: 900, color: cell === "X" ? "#8b5cf6" : "#ec4899" }}>
              {cell}
            </button>
          ))}
        </div>
        <button onClick={reset} style={{ width: "100%", padding: "12px", borderRadius: "14px", background: "linear-gradient(135deg,#8b5cf6,#ec4899)", border: "none", color: "#fff", fontWeight: 700, cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>🔄 New Game</button>
        {!stranger && <div style={{ color: "#f59e0b", fontSize: "12px", textAlign: "center", marginTop: "8px" }}>Connect with a stranger to play!</div>}
      </div>
    </div>
  );
}

function TruthOrDare({ onClose }) {
  const truths = ["What's your biggest fear?","What's the most embarrassing thing you've done?","Do you have a secret crush?","What's your biggest insecurity?","Have you ever lied to your best friend?","What's your most childish habit?","What's the last thing you searched on Google?","Have you ever ghosted someone?"];
  const dares = ["Send a voice message singing a song 🎤","Tell me your most embarrassing memory 😳","Share your most used emoji 😂","Describe your ideal date 💫","Tell me something no one knows about you 🤫","What would you do with 1 million dollars? 💰","Describe yourself in 3 words ✨","Tell me your biggest dream 🌟"];
  const [current, setCurrent] = useState(null);
  const [type, setType] = useState(null);

  const pick = (t) => {
    setType(t);
    const arr = t === "truth" ? truths : dares;
    setCurrent(arr[Math.floor(Math.random() * arr.length)]);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.9)", zIndex: 100, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Sora',sans-serif", padding: "20px" }}>
      <div style={{ background: "rgba(14,12,30,0.99)", border: "1px solid rgba(236,72,153,0.3)", borderRadius: "24px", padding: "24px", width: "100%", maxWidth: "360px", textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
          <span style={{ fontWeight: 800, fontSize: "18px" }}>🎭 Truth or Dare</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#9ca3af", fontSize: "18px", cursor: "pointer" }}>✕</button>
        </div>
        {current ? (
          <div>
            <div style={{ background: type === "truth" ? "rgba(139,92,246,0.1)" : "rgba(236,72,153,0.1)", border: `1px solid ${type === "truth" ? "rgba(139,92,246,0.3)" : "rgba(236,72,153,0.3)"}`, borderRadius: "16px", padding: "20px", marginBottom: "20px" }}>
              <div style={{ fontSize: "12px", fontWeight: 700, color: type === "truth" ? "#8b5cf6" : "#ec4899", marginBottom: "10px", textTransform: "uppercase" }}>{type}</div>
              <div style={{ fontSize: "16px", fontWeight: 600, lineHeight: 1.5 }}>{current}</div>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => pick("truth")} style={{ flex: 1, padding: "12px", borderRadius: "14px", background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)", color: "#a78bfa", fontWeight: 700, cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>🧠 Truth</button>
              <button onClick={() => pick("dare")} style={{ flex: 1, padding: "12px", borderRadius: "14px", background: "rgba(236,72,153,0.15)", border: "1px solid rgba(236,72,153,0.3)", color: "#f9a8d4", fontWeight: 700, cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>🔥 Dare</button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>🎭</div>
            <p style={{ color: "#9ca3af", fontSize: "14px", marginBottom: "24px" }}>Pick a card and answer honestly!</p>
            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => pick("truth")} style={{ flex: 1, padding: "16px", borderRadius: "14px", background: "linear-gradient(135deg,#8b5cf6,#7c3aed)", border: "none", color: "#fff", fontWeight: 800, fontSize: "16px", cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>🧠 Truth</button>
              <button onClick={() => pick("dare")} style={{ flex: 1, padding: "16px", borderRadius: "14px", background: "linear-gradient(135deg,#ec4899,#be185d)", border: "none", color: "#fff", fontWeight: 800, fontSize: "16px", cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>🔥 Dare</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Live Poll Modal ────────────────────────────────────────────────────────
function PollModal({ socket, stranger, onClose, addMessage }) {
  const [question, setQuestion] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");

  const sendPoll = () => {
    if (!question.trim() || !optA.trim() || !optB.trim()) return toast.error("Fill all fields");
    if (!stranger) return toast.error("Connect with a stranger first");
    const poll = { question, options: [{ text: optA, votes: 0 }, { text: optB, votes: 0 }], id: Date.now() };
    addMessage({ id: Date.now(), type: "poll", poll, own: true, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) });
    socket?.emit("message", { type: "poll", poll });
    onClose();
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 100, display: "flex", flexDirection: "column", padding: "20px", fontFamily: "'Sora',sans-serif" }} onClick={onClose}>
      <div style={{ background: "rgba(14,12,30,0.99)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: "24px", padding: "20px", marginTop: "auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
          <span style={{ fontWeight: 800, fontSize: "16px" }}>📊 Create Poll</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#9ca3af", fontSize: "18px", cursor: "pointer" }}>✕</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ask a question..." style={{ padding: "10px 14px", borderRadius: "12px", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", color: "#e5e7eb", fontSize: "14px", fontFamily: "'Sora',sans-serif" }} />
          <input value={optA} onChange={e => setOptA(e.target.value)} placeholder="Option A" style={{ padding: "10px 14px", borderRadius: "12px", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(139,92,246,0.3)", color: "#e5e7eb", fontSize: "14px", fontFamily: "'Sora',sans-serif" }} />
          <input value={optB} onChange={e => setOptB(e.target.value)} placeholder="Option B" style={{ padding: "10px 14px", borderRadius: "12px", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(236,72,153,0.3)", color: "#e5e7eb", fontSize: "14px", fontFamily: "'Sora',sans-serif" }} />
          <button onClick={sendPoll} style={{ padding: "12px", borderRadius: "14px", background: "linear-gradient(135deg,#8b5cf6,#ec4899)", border: "none", color: "#fff", fontWeight: 700, cursor: "pointer", fontFamily: "'Sora',sans-serif", fontSize: "14px" }}>📊 Send Poll</button>
        </div>
      </div>
    </div>
  );
}

// ── Message Bubble with translate + poll + reactions ──────────────────────
function MessageBubble({ msg, socket, stranger }) {
  const [translated, setTranslated] = useState(null);
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [pollVoted, setPollVoted] = useState(null);
  const [pollData, setPollData] = useState(msg.poll || null);
  const [reactions, setReactions] = useState(msg.reactions || []);
  const [showReactions, setShowReactions] = useState(false);

  useEffect(() => {
    if (!socket) return;
    const handlePollVote = ({ pollId, optionIndex }) => {
      if (msg.type === "poll" && pollData?.id === pollId) {
        setPollData(prev => {
          const updated = { ...prev, options: prev.options.map((o, i) => i === optionIndex ? { ...o, votes: o.votes + 1 } : o) };
          return updated;
        });
      }
    };
    const handleReaction = ({ msgId, emoji }) => {
      if (msg.id === msgId) setReactions(prev => [...prev, emoji]);
    };
    socket.on("poll_vote", handlePollVote);
    socket.on("message_reaction", handleReaction);
    return () => { socket.off("poll_vote", handlePollVote); socket.off("message_reaction", handleReaction); };
  }, [socket, pollData, msg.id]);

  const translate = async (langCode) => {
    if (!msg.content) return;
    setTranslating(true);
    setShowLangPicker(false);
    const result = await translateText(msg.content, langCode);
    setTranslated(result);
    setTranslating(false);
  };

  const sendReaction = (emoji) => {
    setReactions(prev => [...prev, emoji]);
    socket?.emit("message_reaction", { msgId: msg.id, emoji });
    setShowReactions(false);
  };

  const votePoll = (i) => {
    if (pollVoted !== null) return;
    setPollVoted(i);
    setPollData(prev => ({ ...prev, options: prev.options.map((o, idx) => idx === i ? { ...o, votes: o.votes + 1 } : o) }));
    socket?.emit("poll_vote", { pollId: pollData.id, optionIndex: i });
  };

  const totalVotes = pollData?.options?.reduce((s, o) => s + o.votes, 0) || 0;
  const own = msg.own;

  if (msg.type === "system") {
    return (
      <div style={{ textAlign: "center" }}>
        <span style={{ background: "rgba(255,255,255,0.06)", borderRadius: "20px", padding: "5px 14px", fontSize: "12px", color: "#6b7280" }}>{msg.content}</span>
      </div>
    );
  }

  if (msg.type === "poll") {
    return (
      <div style={{ maxWidth: "85%", alignSelf: own ? "flex-end" : "flex-start" }}>
        <div style={{ background: "rgba(20,18,40,0.9)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: "16px", padding: "14px", minWidth: "220px" }}>
          <div style={{ fontSize: "11px", color: "#8b5cf6", marginBottom: "8px", fontWeight: 700 }}>📊 POLL</div>
          <div style={{ fontSize: "14px", fontWeight: 700, marginBottom: "12px" }}>{pollData?.question}</div>
          {pollData?.options?.map((opt, i) => {
            const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
            return (
              <div key={i} onClick={() => votePoll(i)} style={{ marginBottom: "8px", cursor: pollVoted === null ? "pointer" : "default" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", fontSize: "13px" }}>
                  <span style={{ fontWeight: pollVoted === i ? 700 : 400 }}>{opt.text}</span>
                  {pollVoted !== null && <span style={{ color: "#8b5cf6" }}>{pct}%</span>}
                </div>
                <div style={{ height: "6px", borderRadius: "3px", background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
                  {pollVoted !== null && <div style={{ height: "100%", width: `${pct}%`, background: i === 0 ? "#8b5cf6" : "#ec4899", borderRadius: "3px", transition: "width 0.5s" }} />}
                </div>
              </div>
            );
          })}
          <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "8px" }}>{totalVotes} vote{totalVotes !== 1 ? "s" : ""}</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: own ? "flex-end" : "flex-start", gap: "2px" }}>
      {/* Reactions display */}
      {reactions.length > 0 && (
        <div style={{ display: "flex", gap: "2px", flexWrap: "wrap", justifyContent: own ? "flex-end" : "flex-start" }}>
          {reactions.map((r, i) => <span key={i} style={{ fontSize: "16px" }}>{r}</span>)}
        </div>
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: "6px", flexDirection: own ? "row-reverse" : "row" }}>
        <div style={{ maxWidth: "75%", background: own ? "linear-gradient(135deg,#8b5cf6,#7c3aed)" : "rgba(255,255,255,0.07)", borderRadius: own ? "18px 18px 4px 18px" : "18px 18px 18px 4px", padding: msg.type === "text" ? "10px 14px" : "4px", overflow: "hidden" }}>
          {msg.type === "text" && (
            <>
              <p style={{ fontSize: "14px", lineHeight: 1.5, margin: 0, color: own ? "#fff" : "#e5e7eb" }}>{msg.content}</p>
              {translating && <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", marginTop: "4px", fontStyle: "italic" }}>Translating...</p>}
              {translated && <div style={{ marginTop: "6px", paddingTop: "6px", borderTop: "1px solid rgba(255,255,255,0.15)" }}><p style={{ fontSize: "13px", color: own ? "rgba(255,255,255,0.85)" : "#c4b5fd", margin: 0, fontStyle: "italic" }}>🌍 {translated}</p></div>}
              <div style={{ fontSize: "10px", color: own ? "rgba(255,255,255,0.5)" : "#4b5563", marginTop: "4px", textAlign: "right" }}>{msg.time}</div>
            </>
          )}
          {msg.type === "image" && <img src={msg.mediaUrl} style={{ maxWidth: "220px", borderRadius: "12px", display: "block" }} alt="" />}
          {msg.type === "video" && <video src={msg.mediaUrl} controls style={{ maxWidth: "220px", borderRadius: "12px", display: "block" }} />}
          {msg.type === "voice" && <audio src={msg.mediaUrl} controls style={{ maxWidth: "220px" }} />}
          {msg.type === "location" && (
            <a href={`https://maps.google.com/?q=${msg.latitude},${msg.longitude}`} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 14px", color: "#c4b5fd", fontSize: "13px" }}>
              📍 <span>View location on map</span>
            </a>
          )}
        </div>

        {/* Quick action buttons */}
        {msg.type === "text" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <button onClick={() => setShowReactions(s => !s)} style={{ background: "rgba(255,255,255,0.07)", border: "none", borderRadius: "8px", padding: "3px 6px", cursor: "pointer", fontSize: "12px" }}>😊</button>
            <button onClick={() => setShowLangPicker(s => !s)} style={{ background: "rgba(255,255,255,0.07)", border: "none", borderRadius: "8px", padding: "3px 6px", cursor: "pointer", fontSize: "12px" }}>🌍</button>
          </div>
        )}
      </div>

      {/* Reaction picker */}
      {showReactions && (
        <div style={{ display: "flex", gap: "6px", background: "rgba(14,12,30,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "20px", padding: "6px 10px" }}>
          {["❤️","😂","😮","😢","🔥","👏","💜","🎉"].map(e => (
            <button key={e} onClick={() => sendReaction(e)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "20px", padding: "2px" }}>{e}</button>
          ))}
        </div>
      )}

      {/* Language picker */}
      {showLangPicker && (
        <div style={{ background: "rgba(14,12,30,0.97)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: "16px", padding: "12px", maxHeight: "180px", overflowY: "auto", minWidth: "180px" }}>
          <div style={{ fontSize: "11px", color: "#9ca3af", marginBottom: "8px", fontWeight: 700 }}>Translate to:</div>
          {LANGUAGES.map(l => (
            <button key={l.code} onClick={() => translate(l.code)} style={{ display: "block", width: "100%", textAlign: "left", padding: "6px 8px", background: "none", border: "none", color: "#e5e7eb", fontSize: "12px", cursor: "pointer", borderRadius: "8px", fontFamily: "'Sora',sans-serif" }}>
              {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Chat Page ─────────────────────────────────────────────────────────
export default function ChatPage() {
  const router = useRouter();
  const { user, token, stranger, messages, isMatching, addMessage, clearChat, setMatching, setStranger } = useStore();
  const socket = useSocket();

  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [revealed, setRevealed] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimer = useRef(null);

  const [callState, setCallState] = useState("idle");
  const [callType, setCallType] = useState("video");
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerRef = useRef(null);
  const [sharingLocation, setSharingLocation] = useState(false);

  // New feature states
  const [showWatchTogether, setShowWatchTogether] = useState(false);
  const [showGame, setShowGame] = useState(null); // "tictactoe" | "truthordare"
  const [showPoll, setShowPoll] = useState(false);
  const [showMoreActions, setShowMoreActions] = useState(false);

  useEffect(() => {
    if (!token) return router.replace("/");
    if (!socket) return;
    if (!stranger && !isMatching) { socket.emit("find_match"); setMatching(true); }

    socket.on("typing", (v) => setPartnerTyping(v));
    socket.on("partner_revealed", (profile) => {
      setRevealed(profile);
      addMessage({ id: Date.now(), type: "system", content: `${profile.display_name} revealed their profile!` });
    });
    socket.on("call_offer", handleIncomingCall);
    socket.on("call_answer", handleCallAnswer);
    socket.on("ice_candidate", handleIceCandidate);
    socket.on("call_ended", endCall);

    // New socket events
    socket.on("message", (msg) => {
      addMessage({ ...msg, own: false, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) });
    });
    socket.on("watch_together", ({ videoId }) => {
      addMessage({ id: Date.now(), type: "system", content: "🎬 Stranger started Watch Together!" });
      setShowWatchTogether(true);
    });

    return () => {
      socket.off("typing"); socket.off("partner_revealed");
      socket.off("call_offer"); socket.off("call_answer");
      socket.off("ice_candidate"); socket.off("call_ended");
      socket.off("message"); socket.off("watch_together");
    };
  }, [socket, token]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
  useEffect(() => {
    if (localStream && localVideoRef.current) localVideoRef.current.srcObject = localStream;
    if (remoteStream && remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStream;
  }, [localStream, remoteStream]);

  const sendText = () => {
    if (!text.trim() || !stranger) return;
    const msg = { id: Date.now(), type: "text", content: text, own: true, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) };
    addMessage(msg);
    socket.emit("message", { type: "text", content: text });
    setText("");
    socket.emit("typing", false);
  };

  const handleTyping = (v) => {
    setText(v);
    if (!typing) { setTyping(true); socket.emit("typing", true); }
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => { setTyping(false); socket.emit("typing", false); }, 1500);
  };

  const sendFile = async (file) => {
    if (!file || !stranger) return;
    const toastId = toast.loading("Uploading...");
    try {
      const fd = new FormData(); fd.append("file", file);
      const { data } = await api.post("/upload", fd);
      addMessage({ id: Date.now(), type: data.type, mediaUrl: data.url, own: true, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) });
      socket.emit("message", { type: data.type, mediaUrl: data.url });
      toast.dismiss(toastId);
    } catch { toast.error("Upload failed", { id: toastId }); }
  };

  const shareLocation = () => {
    if (!navigator.geolocation) return toast.error("Location not supported");
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude, longitude } = pos.coords;
      addMessage({ id: Date.now(), type: "location", latitude, longitude, own: true, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) });
      socket.emit("message", { type: "location", latitude, longitude });
      setSharingLocation(true);
    }, () => toast.error("Location access denied"));
  };

  const startCall = async (type) => {
    if (!stranger) return;
    setCallType(type);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: type === "video", audio: true });
      setLocalStream(stream);
      const peer = new SimplePeer({ initiator: true, trickle: false, stream });
      peerRef.current = peer;
      peer.on("signal", data => socket.emit("call_offer", { signal: data, callType: type }));
      peer.on("stream", stream => { setRemoteStream(stream); setCallState("in_call"); });
      setCallState("calling");
    } catch { toast.error("Camera/mic access denied"); }
  };

  const handleIncomingCall = async ({ signal, callType: type }) => {
    setCallType(type);
    const accept = window.confirm(`${stranger?.display_name || "Stranger"} wants to ${type} call. Accept?`);
    if (!accept) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: type === "video", audio: true });
      setLocalStream(stream);
      const peer = new SimplePeer({ initiator: false, trickle: false, stream });
      peerRef.current = peer;
      peer.on("signal", data => socket.emit("call_answer", { signal: data }));
      peer.on("stream", s => { setRemoteStream(s); setCallState("in_call"); });
      peer.signal(signal);
    } catch { toast.error("Camera/mic access denied"); }
  };

  const handleCallAnswer = ({ signal }) => peerRef.current?.signal(signal);
  const handleIceCandidate = ({ candidate }) => peerRef.current?.signal(candidate);
  const endCall = () => {
    peerRef.current?.destroy(); peerRef.current = null;
    localStream?.getTracks().forEach(t => t.stop());
    setLocalStream(null); setRemoteStream(null); setCallState("idle");
    socket.emit("call_end");
  };

  const skip = () => { socket.emit("skip"); clearChat(); setMatching(true); socket.emit("find_match"); };
  const endChat = () => { socket.emit("skip"); clearChat(); router.push("/home"); };
  const report = () => { socket.emit("report", { reason: "inappropriate behavior" }); toast.success("Reported. Finding new match..."); };
  const revealProfile = () => { socket.emit("reveal_profile"); toast.success("Profile revealed to stranger! ✨"); };

  if (!token) return null;

  if (callState !== "idle") {
    return (
      <div style={{ position: "fixed", inset: 0, background: "#07060f", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Sora',sans-serif", zIndex: 100 }}>
        {callType === "video" ? (
          <>
            <video ref={remoteVideoRef} autoPlay playsInline style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", background: "#000" }} />
            <video ref={localVideoRef} autoPlay playsInline muted style={{ position: "absolute", bottom: "100px", right: "16px", width: "100px", height: "140px", borderRadius: "14px", objectFit: "cover", border: "2px solid rgba(255,255,255,0.2)" }} />
          </>
        ) : (
          <div style={{ textAlign: "center" }}>
            <div style={{ width: "100px", height: "100px", borderRadius: "50%", background: "linear-gradient(135deg,#8b5cf6,#ec4899)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "40px", margin: "0 auto 20px" }}>🎤</div>
            <div style={{ fontSize: "20px", fontWeight: 700 }}>{callState === "calling" ? "Calling..." : "Voice call"}</div>
          </div>
        )}
        <div style={{ position: "absolute", bottom: "40px", display: "flex", gap: "20px" }}>
          <button onClick={endCall} style={{ width: "60px", height: "60px", borderRadius: "50%", background: "#ef4444", border: "none", fontSize: "24px", cursor: "pointer" }}>📵</button>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-page">

      {/* Header */}
      <div style={{ padding: "14px 16px", background: "rgba(14,12,26,0.95)", borderBottom: "1px solid rgba(255,255,255,0.07)", backdropFilter: "blur(20px)", display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
        <button onClick={endChat} style={{ background: "none", border: "none", color: "#9ca3af", fontSize: "20px", cursor: "pointer", padding: "4px" }}>←</button>
        <div style={{ position: "relative" }}>
          <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "rgba(139,92,246,0.15)", border: "2px solid rgba(139,92,246,0.4)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            {revealed?.avatar_url ? <img src={revealed.avatar_url} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: "18px" }}>🎭</span>}
          </div>
          <div style={{ position: "absolute", bottom: -1, right: -1, width: "12px", height: "12px", borderRadius: "50%", background: stranger ? "#22c55e" : "#6b7280", border: "2px solid #07060f" }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: "14px" }}>
            {revealed ? revealed.display_name : (stranger ? "Anonymous Stranger" : "Searching...")}
            {stranger?.is_premium && <span style={{ marginLeft: "6px", background: "rgba(245,158,11,0.2)", color: "#fbbf24", borderRadius: "8px", padding: "1px 6px", fontSize: "10px" }}>⭐</span>}
          </div>
          <div style={{ fontSize: "11px", color: isMatching ? "#f59e0b" : stranger ? "#22c55e" : "#6b7280" }}>
            {isMatching ? "Finding match..." : stranger ? (partnerTyping ? "typing..." : "Connected") : "Disconnected"}
          </div>
        </div>
        {stranger && (
          <div style={{ display: "flex", gap: "8px" }}>
            <button onClick={() => startCall("voice")} style={{ width: "36px", height: "36px", borderRadius: "50%", background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.3)", fontSize: "16px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>🎤</button>
            <button onClick={() => startCall("video")} style={{ width: "36px", height: "36px", borderRadius: "50%", background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)", fontSize: "16px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>📹</button>
          </div>
        )}
      </div>

      {/* Action bar */}
      {stranger && (
        <div style={{ padding: "8px 12px", background: "rgba(10,8,20,0.6)", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", gap: "6px", flexShrink: 0, overflowX: "auto", scrollbarWidth: "none" }}>
          {[
            { label: "⏭ Next", action: skip, color: "#f59e0b" },
            { label: "👁 Reveal", action: revealProfile, color: "#8b5cf6" },
            { label: "🎬 Watch", action: () => setShowWatchTogether(true), color: "#ec4899" },
            { label: "🎮 Game", action: () => setShowMoreActions(s => !s), color: "#22c55e" },
            { label: "📊 Poll", action: () => setShowPoll(true), color: "#3b82f6" },
            { label: "🚨 Report", action: report, color: "#ef4444" },
          ].map(({ label, action, color }) => (
            <button key={label} onClick={action} style={{ padding: "5px 12px", borderRadius: "20px", background: "rgba(255,255,255,0.05)", border: `1px solid ${color}33`, color, fontSize: "12px", fontWeight: 600, cursor: "pointer", fontFamily: "'Sora',sans-serif", whiteSpace: "nowrap", flexShrink: 0 }}>
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Game picker dropdown */}
      {showMoreActions && (
        <div style={{ padding: "8px 12px", background: "rgba(10,8,20,0.8)", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", gap: "8px", flexShrink: 0 }}>
          <button onClick={() => { setShowGame("tictactoe"); setShowMoreActions(false); }} style={{ flex: 1, padding: "8px", borderRadius: "12px", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", color: "#86efac", fontSize: "13px", fontWeight: 700, cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>🎮 Tic-Tac-Toe</button>
          <button onClick={() => { setShowGame("truthordare"); setShowMoreActions(false); }} style={{ flex: 1, padding: "8px", borderRadius: "12px", background: "rgba(236,72,153,0.1)", border: "1px solid rgba(236,72,153,0.3)", color: "#f9a8d4", fontSize: "13px", fontWeight: 700, cursor: "pointer", fontFamily: "'Sora',sans-serif" }}>🎭 Truth or Dare</button>
        </div>
      )}

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 12px", display: "flex", flexDirection: "column", gap: "8px" }}>
        {isMatching && !stranger && (
          <div style={{ textAlign: "center", padding: "40px 20px" }}>
            <div style={{ fontSize: "48px", marginBottom: "16px", animation: "float 2s infinite" }}>🎲</div>
            <div style={{ fontWeight: 700, fontSize: "16px", marginBottom: "8px" }}>Finding your match...</div>
            <div style={{ color: "#6b7280", fontSize: "13px" }}>This usually takes a few seconds</div>
          </div>
        )}
        {stranger && messages.length === 0 && (
          <div style={{ textAlign: "center", padding: "20px" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: "20px", padding: "8px 16px" }}>
              <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#22c55e" }} />
              <span style={{ fontSize: "13px", color: "#86efac" }}>Connected! Say hello 👋</span>
            </div>
            <div style={{ marginTop: "12px", display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" }}>
              {["🎬 Watch Together", "🎮 Play a game", "📊 Create a poll"].map(tip => (
                <span key={tip} style={{ fontSize: "11px", color: "#6b7280", background: "rgba(255,255,255,0.04)", borderRadius: "12px", padding: "4px 10px" }}>{tip}</span>
              ))}
            </div>
          </div>
        )}
        {messages.map((msg, i) => <MessageBubble key={msg.id || i} msg={msg} socket={socket} stranger={stranger} />)}
        {partnerTyping && (
          <div style={{ display: "flex", gap: "4px", alignItems: "center", padding: "8px 12px", background: "rgba(255,255,255,0.05)", borderRadius: "18px", alignSelf: "flex-start", width: "fit-content" }}>
            {[0,1,2].map(i => <div key={i} style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#8b5cf6", animation: `bounce 1s infinite ${i*0.2}s` }} />)}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <div style={{ padding: "10px 12px 28px", background: "rgba(10,8,20,0.95)", borderTop: "1px solid rgba(255,255,255,0.07)", flexShrink: 0 }}>
        <div style={{ display: "flex", gap: "8px", marginBottom: "8px", overflowX: "auto", scrollbarWidth: "none" }}>
          {[{ icon: "📷", accept: "image/*", label: "Photo" }, { icon: "🎬", accept: "video/*", label: "Video" }, { icon: "🎤", accept: "audio/*", label: "Voice" }].map(({ icon, accept, label }) => (
            <label key={label} style={{ display: "flex", alignItems: "center", gap: "5px", padding: "6px 12px", borderRadius: "20px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", fontSize: "12px", color: "#9ca3af", cursor: "pointer", flexShrink: 0 }}>
              {icon} {label}<input type="file" accept={accept} style={{ display: "none" }} onChange={e => sendFile(e.target.files[0])} disabled={!stranger} />
            </label>
          ))}
          <button onClick={shareLocation} disabled={!stranger} style={{ padding: "6px 12px", borderRadius: "20px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", fontSize: "12px", color: "#9ca3af", cursor: "pointer", fontFamily: "'Sora',sans-serif", flexShrink: 0 }}>📍 Location</button>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "flex-end" }}>
          <textarea value={text} onChange={e => handleTyping(e.target.value)} onKeyDown={e => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), sendText())} placeholder={stranger ? "Type a message..." : "Waiting for match..."} disabled={!stranger} style={{ flex: 1, resize: "none", height: "44px", maxHeight: "120px", borderRadius: "22px", padding: "12px 16px", fontSize: "14px" }} rows={1} />
          <button onClick={sendText} disabled={!stranger || !text.trim()} style={{ width: "44px", height: "44px", borderRadius: "50%", background: text.trim() ? "linear-gradient(135deg,#8b5cf6,#ec4899)" : "rgba(255,255,255,0.1)", border: "none", fontSize: "18px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background 0.2s" }}>➤</button>
        </div>
      </div>

      {/* Feature Modals */}
      {showWatchTogether && <WatchTogetherModal socket={socket} stranger={stranger} onClose={() => setShowWatchTogether(false)} />}
      {showGame === "tictactoe" && <TicTacToe socket={socket} stranger={stranger} onClose={() => setShowGame(null)} />}
      {showGame === "truthordare" && <TruthOrDare onClose={() => setShowGame(null)} />}
      {showPoll && <PollModal socket={socket} stranger={stranger} onClose={() => setShowPoll(false)} addMessage={addMessage} />}

      <style>{`
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
      `}</style>
    </div>
  );
}
