"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Match = {
  id: string;
  opponent: string;
  map: string;
  result: "W" | "L";
  score: string;
  date: string;
  kills: number;
  deaths: number;
  assists: number;
  adr: number;
  hs: number;
};

type Highlight = {
  id: string;
  title: string;
  time: number;
  note: string;
  type: "ACE" | "CLUTCH" | "4K" | "ENTRY" | "PICK" | "CUSTOM";
};

const matches: Match[] = [
  {
    id: "m1",
    opponent: "Spirit",
    map: "Mirage",
    result: "W",
    score: "13-9",
    date: "Today",
    kills: 24,
    deaths: 16,
    assists: 6,
    adr: 98,
    hs: 42,
  },
  {
    id: "m2",
    opponent: "Navi",
    map: "Inferno",
    result: "L",
    score: "10-13",
    date: "Yesterday",
    kills: 19,
    deaths: 20,
    assists: 5,
    adr: 84,
    hs: 38,
  },
  {
    id: "m3",
    opponent: "Faze",
    map: "Ancient",
    result: "W",
    score: "13-6",
    date: "2 days ago",
    kills: 28,
    deaths: 12,
    assists: 4,
    adr: 112,
    hs: 47,
  },
  {
    id: "m4",
    opponent: "G2",
    map: "Nuke",
    result: "W",
    score: "13-11",
    date: "3 days ago",
    kills: 22,
    deaths: 18,
    assists: 7,
    adr: 91,
    hs: 40,
  },
];

const baseHighlights: Record<string, Highlight[]> = {
  m1: [
    { id: "h1", title: "1v3 clutch", time: 84, note: "Retake on B site", type: "CLUTCH" },
    { id: "h2", title: "4K hold", time: 212, note: "A ramp defense", type: "4K" },
    { id: "h3", title: "Entry double", time: 368, note: "Fast palace entry", type: "ENTRY" },
  ],
  m2: [
    { id: "h4", title: "Opening pick", time: 47, note: "Long range headshot", type: "PICK" },
    { id: "h5", title: "1v2 clutch", time: 301, note: "Late round save attempt", type: "CLUTCH" },
  ],
  m3: [
    { id: "h6", title: "ACE", time: 130, note: "Clean site clear", type: "ACE" },
    { id: "h7", title: "4K spray", time: 257, note: "Post-plant control", type: "4K" },
  ],
  m4: [
    { id: "h8", title: "Entry frag", time: 55, note: "Utility-assisted push", type: "ENTRY" },
    { id: "h9", title: "3K round end", time: 402, note: "Retake cleanup", type: "CUSTOM" },
  ],
};

function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-sub">{sub}</div>
    </div>
  );
}

export default function Page() {
  const [selectedMatchId, setSelectedMatchId] = useState(matches[0].id);
  const [uploadedVideo, setUploadedVideo] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>("No video loaded");
  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(null);
  const [customHighlights, setCustomHighlights] = useState<Highlight[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newTime, setNewTime] = useState("");
  const [newNote, setNewNote] = useState("");

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const selectedMatch = useMemo(
    () => matches.find((m) => m.id === selectedMatchId) ?? matches[0],
    [selectedMatchId]
  );

  const allHighlights = useMemo(() => {
    const base = baseHighlights[selectedMatchId] ?? [];
    return [...base, ...customHighlights.filter((h) => h.id.startsWith(selectedMatchId))].sort(
      (a, b) => a.time - b.time
    );
  }, [selectedMatchId, customHighlights]);

  const overview = useMemo(() => {
    const totalKills = matches.reduce((sum, m) => sum + m.kills, 0);
    const totalDeaths = matches.reduce((sum, m) => sum + m.deaths, 0);
    const totalAdr = Math.round(matches.reduce((sum, m) => sum + m.adr, 0) / matches.length);
    const totalWins = matches.filter((m) => m.result === "W").length;
    const winrate = Math.round((totalWins / matches.length) * 100);
    const hs = Math.round(matches.reduce((sum, m) => sum + m.hs, 0) / matches.length);
    return {
      kd: (totalKills / totalDeaths).toFixed(2),
      adr: totalAdr,
      winrate,
      hs,
      matches: matches.length,
    };
  }, []);

  useEffect(() => {
    return () => {
      if (uploadedVideo) URL.revokeObjectURL(uploadedVideo);
    };
  }, [uploadedVideo]);

  const onPickFile = (file: File | null) => {
    if (!file) return;
    if (uploadedVideo) URL.revokeObjectURL(uploadedVideo);

    const url = URL.createObjectURL(file);
    setUploadedVideo(url);
    setUploadedFileName(file.name);
  };

  const seekTo = (seconds: number, highlightId: string) => {
    setActiveHighlightId(highlightId);
    if (videoRef.current) {
      videoRef.current.currentTime = seconds;
      videoRef.current.play().catch(() => {});
    }
  };

  const addCustomHighlight = () => {
    const time = Number(newTime);
    if (!newTitle.trim() || Number.isNaN(time) || time < 0) return;

    const item: Highlight = {
      id: `${selectedMatchId}-${crypto.randomUUID()}`,
      title: newTitle.trim(),
      time,
      note: newNote.trim() || "Custom marker",
      type: "CUSTOM",
    };

    setCustomHighlights((prev) => [...prev, item]);
    setNewTitle("");
    setNewTime("");
    setNewNote("");
  };

  return (
    <>
      <main className="shell">
        <section className="topbar">
          <div>
            <div className="badge">CS2 TRACKER</div>
            <h1>Tracker-style dashboard + highlight viewer</h1>
            <p>
              Vercel дээр publish хийхэд бэлэн, өөрийн MP4 highlight-аа upload хийгээд
              chapter-уудаар нь шууд үзнэ.
            </p>
          </div>

          <div className="top-actions">
            <label className="upload-btn">
              Upload video
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={(e) => onPickFile(e.target.files?.[0] ?? null)}
                hidden
              />
            </label>
            <div className="file-pill">{uploadedFileName}</div>
          </div>
        </section>

        <section className="stats-grid">
          <StatCard label="Win rate" value={`${overview.winrate}%`} sub="Last 4 matches" />
          <StatCard label="K/D" value={overview.kd} sub="Kills / deaths combined" />
          <StatCard label="ADR" value={String(overview.adr)} sub="Average damage per round" />
          <StatCard label="HS %" value={`${overview.hs}%`} sub="Headshot rate" />
          <StatCard label="Matches" value={String(overview.matches)} sub="Tracked games" />
        </section>

        <section className="content-grid">
          <aside className="panel left-panel">
            <div className="panel-head">
              <h2>Recent matches</h2>
              <span>Tracker view</span>
            </div>

            <div className="match-list">
              {matches.map((match) => {
                const active = match.id === selectedMatchId;
                return (
                  <button
                    key={match.id}
                    className={`match-card ${active ? "active" : ""}`}
                    onClick={() => {
                      setSelectedMatchId(match.id);
                      setActiveHighlightId(null);
                      setCustomHighlights([]);
                    }}
                  >
                    <div className="match-row">
                      <strong>
                        {match.opponent} <span>• {match.map}</span>
                      </strong>
                      <span className={`result ${match.result === "W" ? "win" : "loss"}`}>
                        {match.result}
                      </span>
                    </div>
                    <div className="match-row meta">
                      <span>{match.date}</span>
                      <span>{match.score}</span>
                    </div>
                    <div className="match-grid">
                      <div>
                        <small>K</small>
                        <b>{match.kills}</b>
                      </div>
                      <div>
                        <small>D</small>
                        <b>{match.deaths}</b>
                      </div>
                      <div>
                        <small>A</small>
                        <b>{match.assists}</b>
                      </div>
                      <div>
                        <small>ADR</small>
                        <b>{match.adr}</b>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mini-panel">
              <div className="panel-head">
                <h3>Match focus</h3>
                <span>{selectedMatch.map}</span>
              </div>
              <div className="focus-stats">
                <div>
                  <small>Opponent</small>
                  <strong>{selectedMatch.opponent}</strong>
                </div>
                <div>
                  <small>Score</small>
                  <strong>{selectedMatch.score}</strong>
                </div>
                <div>
                  <small>HS%</small>
                  <strong>{selectedMatch.hs}%</strong>
                </div>
                <div>
                  <small>ADR</small>
                  <strong>{selectedMatch.adr}</strong>
                </div>
              </div>
            </div>
          </aside>

          <section className="panel center-panel">
            <div className="panel-head">
              <h2>Highlight player</h2>
              <span>
                {uploadedVideo ? "Uploaded video ready" : "Upload an MP4 to play clips"}
              </span>
            </div>

            <div className="video-shell">
              {uploadedVideo ? (
                <video ref={videoRef} controls playsInline className="video">
                  <source src={uploadedVideo} />
                </video>
              ) : (
                <div className="video-placeholder">
                  <div className="play-icon">▶</div>
                  <h3>No video loaded yet</h3>
                  <p>
                    Upload a CS2 highlight video file. Chapters and custom timestamps will
                    become clickable here.
                  </p>
                </div>
              )}
            </div>

            <div className="chapter-row">
              {allHighlights.length === 0 ? (
                <div className="empty-note">
                  No highlights yet. Add one below, or switch to another match.
                </div>
              ) : (
                allHighlights.map((clip) => {
                  const active = activeHighlightId === clip.id;
                  return (
                    <button
                      key={clip.id}
                      className={`chapter-chip ${active ? "active" : ""}`}
                      onClick={() => seekTo(clip.time, clip.id)}
                    >
                      <span className="chapter-type">{clip.type}</span>
                      <strong>{clip.title}</strong>
                      <small>
                        {formatTime(clip.time)} • {clip.note}
                      </small>
                    </button>
                  );
                })
              )}
            </div>

            <div className="custom-builder">
              <div className="panel-head">
                <h3>Add custom highlight</h3>
                <span>Timestamp in seconds</span>
              </div>

              <div className="form-grid">
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Highlight title"
                />
                <input
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  placeholder="Time (e.g. 94)"
                  inputMode="numeric"
                />
                <input
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Short note"
                />
                <button className="save-btn" onClick={addCustomHighlight}>
                  Save marker
                </button>
              </div>
            </div>
          </section>

          <aside className="panel right-panel">
            <div className="panel-head">
              <h2>Tracker summary</h2>
              <span>Scope-style layout</span>
            </div>

            <div className="summary-stack">
              <div className="summary-card">
                <small>Premier rating</small>
                <strong>16,820</strong>
                <span>+212 this week</span>
              </div>
              <div className="summary-card">
                <small>Most played</small>
                <strong>Mirage</strong>
                <span>68% win rate</span>
              </div>
              <div className="summary-card">
                <small>Best role</small>
                <strong>Entry + lurk</strong>
                <span>Based on recent matches</span>
              </div>
              <div className="summary-card">
                <small>Favorite weapon</small>
                <strong>AK-47</strong>
                <span>1.24 K/D on rifle rounds</span>
              </div>
            </div>

            <div className="mini-chart">
              <div className="panel-head">
                <h3>Round impact</h3>
                <span>last 4 games</span>
              </div>
              <div className="bars">
                {[72, 54, 88, 63].map((bar, idx) => (
                  <div key={idx} className="bar-wrap">
                    <div className="bar" style={{ height: `${bar}%` }} />
                    <small>G{idx + 1}</small>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </section>
      </main>

      <style jsx global>{`
        :root {
          color-scheme: dark;
        }

        * {
          box-sizing: border-box;
        }

        html,
        body {
          margin: 0;
          padding: 0;
          min-height: 100%;
          background:
            radial-gradient(circle at top, rgba(33, 125, 255, 0.18), transparent 32%),
            linear-gradient(180deg, #08111f 0%, #050913 100%);
          color: #e8eefc;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont,
            "Segoe UI", sans-serif;
        }

        body {
          overflow-x: hidden;
        }

        button,
        input {
          font: inherit;
        }

        .shell {
          max-width: 1500px;
          margin: 0 auto;
          padding: 28px;
        }

        .topbar {
          display: flex;
          justify-content: space-between;
          gap: 24px;
          align-items: flex-start;
          margin-bottom: 24px;
        }

        .badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 7px 12px;
          border-radius: 999px;
          background: rgba(88, 147, 255, 0.14);
          border: 1px solid rgba(126, 167, 255, 0.18);
          color: #9fc0ff;
          font-size: 12px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          width: fit-content;
        }

        h1 {
          margin: 14px 0 10px;
          font-size: clamp(2rem, 4vw, 4rem);
          line-height: 1.02;
        }

        .topbar p {
          max-width: 720px;
          margin: 0;
          color: rgba(232, 238, 252, 0.7);
          font-size: 16px;
          line-height: 1.7;
        }

        .top-actions {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 12px;
          min-width: 240px;
        }

        .upload-btn {
          cursor: pointer;
          padding: 12px 16px;
          border-radius: 16px;
          border: 1px solid rgba(135, 168, 255, 0.2);
          background: linear-gradient(180deg, rgba(95, 138, 255, 0.18), rgba(32, 49, 95, 0.35));
          color: #f3f7ff;
          font-weight: 700;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
        }

        .file-pill {
          padding: 10px 14px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: rgba(232, 238, 252, 0.72);
          font-size: 13px;
          max-width: 240px;
          text-overflow: ellipsis;
          white-space: nowrap;
          overflow: hidden;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 18px;
        }

        .stat-card {
          padding: 18px;
          border-radius: 22px;
          background: linear-gradient(180deg, rgba(13, 20, 34, 0.95), rgba(8, 12, 22, 0.95));
          border: 1px solid rgba(124, 156, 229, 0.14);
          box-shadow: 0 18px 50px rgba(0, 0, 0, 0.35);
        }

        .stat-label {
          font-size: 12px;
          color: rgba(232, 238, 252, 0.58);
          text-transform: uppercase;
          letter-spacing: 0.12em;
        }

        .stat-value {
          margin-top: 10px;
          font-size: 30px;
          font-weight: 800;
        }

        .stat-sub {
          margin-top: 6px;
          color: rgba(232, 238, 252, 0.68);
          font-size: 13px;
        }

        .content-grid {
          display: grid;
          grid-template-columns: 360px minmax(0, 1fr) 320px;
          gap: 16px;
          align-items: start;
        }

        .panel {
          border-radius: 26px;
          background: rgba(10, 16, 28, 0.8);
          border: 1px solid rgba(126, 164, 255, 0.12);
          box-shadow: 0 20px 70px rgba(0, 0, 0, 0.38);
          backdrop-filter: blur(16px);
          padding: 18px;
        }

        .panel-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 14px;
        }

        .panel-head h2,
        .panel-head h3 {
          margin: 0;
          font-size: 16px;
          letter-spacing: 0.02em;
        }

        .panel-head span {
          font-size: 12px;
          color: rgba(232, 238, 252, 0.55);
        }

        .match-list {
          display: grid;
          gap: 12px;
        }

        .match-card {
          width: 100%;
          text-align: left;
          border: 1px solid rgba(255, 255, 255, 0.06);
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.02));
          color: inherit;
          border-radius: 20px;
          padding: 16px;
          cursor: pointer;
          transition: 0.18s ease;
        }

        .match-card:hover,
        .match-card.active {
          transform: translateY(-2px);
          border-color: rgba(126, 167, 255, 0.28);
          background: linear-gradient(180deg, rgba(77, 121, 255, 0.18), rgba(255, 255, 255, 0.03));
        }

        .match-row {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          align-items: center;
        }

        .match-row strong {
          font-size: 14px;
          font-weight: 750;
        }

        .match-row strong span {
          color: rgba(232, 238, 252, 0.55);
          font-weight: 600;
        }

        .match-row.meta {
          margin-top: 8px;
          color: rgba(232, 238, 252, 0.62);
          font-size: 12px;
        }

        .result {
          padding: 5px 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 800;
        }

        .result.win {
          background: rgba(65, 199, 130, 0.14);
          color: #76f2b0;
        }

        .result.loss {
          background: rgba(255, 98, 98, 0.12);
          color: #ff9d9d;
        }

        .match-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
          margin-top: 14px;
        }

        .match-grid div {
          padding: 10px;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.04);
        }

        .match-grid small {
          display: block;
          color: rgba(232, 238, 252, 0.5);
          font-size: 11px;
          margin-bottom: 4px;
        }

        .match-grid b {
          font-size: 16px;
        }

        .mini-panel {
          margin-top: 14px;
          padding: 16px;
          border-radius: 20px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .focus-stats {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .focus-stats small,
        .summary-card small {
          display: block;
          color: rgba(232, 238, 252, 0.5);
          margin-bottom: 5px;
        }

        .focus-stats strong,
        .summary-card strong {
          font-size: 16px;
        }

        .center-panel {
          min-height: 820px;
        }

        .video-shell {
          border-radius: 22px;
          overflow: hidden;
          background:
            radial-gradient(circle at top, rgba(72, 132, 255, 0.2), transparent 30%),
            linear-gradient(180deg, rgba(16, 23, 40, 0.92), rgba(7, 10, 16, 0.98));
          border: 1px solid rgba(126, 167, 255, 0.16);
          min-height: 420px;
        }

        .video {
          width: 100%;
          height: 420px;
          background: #000;
          object-fit: contain;
          display: block;
        }

        .video-placeholder {
          height: 420px;
          display: grid;
          place-items: center;
          text-align: center;
          padding: 24px;
        }

        .play-icon {
          width: 84px;
          height: 84px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.08);
          font-size: 28px;
          margin-bottom: 14px;
        }

        .video-placeholder h3 {
          margin: 0 0 8px;
          font-size: 22px;
        }

        .video-placeholder p {
          margin: 0;
          max-width: 520px;
          color: rgba(232, 238, 252, 0.68);
          line-height: 1.65;
        }

        .chapter-row {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 16px;
        }

        .chapter-chip {
          flex: 1 1 220px;
          text-align: left;
          border: 1px solid rgba(255, 255, 255, 0.07);
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.02));
          color: inherit;
          border-radius: 18px;
          padding: 14px;
          cursor: pointer;
        }

        .chapter-chip.active {
          border-color: rgba(126, 167, 255, 0.3);
          background: linear-gradient(180deg, rgba(78, 125, 255, 0.2), rgba(255, 255, 255, 0.03));
        }

        .chapter-type {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 4px 8px;
          border-radius: 999px;
          background: rgba(104, 146, 255, 0.14);
          color: #bcd0ff;
          font-size: 11px;
          letter-spacing: 0.1em;
          margin-bottom: 8px;
        }

        .chapter-chip strong {
          display: block;
          font-size: 14px;
          margin-bottom: 4px;
        }

        .chapter-chip small {
          color: rgba(232, 238, 252, 0.62);
          line-height: 1.5;
          display: block;
        }

        .empty-note {
          padding: 14px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.04);
          color: rgba(232, 238, 252, 0.68);
        }

        .custom-builder {
          margin-top: 18px;
          padding-top: 6px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1.2fr 0.6fr 1fr auto;
          gap: 10px;
        }

        .form-grid input {
          width: 100%;
          border-radius: 14px;
          padding: 14px 14px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(255, 255, 255, 0.04);
          color: #f2f6ff;
          outline: none;
        }

        .form-grid input::placeholder {
          color: rgba(232, 238, 252, 0.4);
        }

        .save-btn {
          border: 0;
          border-radius: 14px;
          padding: 14px 18px;
          background: linear-gradient(180deg, #5f8cff, #3561f4);
          color: white;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 14px 30px rgba(48, 92, 225, 0.32);
        }

        .right-panel {
          display: grid;
          gap: 14px;
        }

        .summary-stack {
          display: grid;
          gap: 12px;
        }

        .summary-card {
          padding: 16px;
          border-radius: 18px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .summary-card span {
          display: block;
          color: rgba(232, 238, 252, 0.62);
          font-size: 12px;
          margin-top: 4px;
        }

        .mini-chart {
          padding: 16px;
          border-radius: 20px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .bars {
          display: flex;
          align-items: end;
          justify-content: space-between;
          gap: 10px;
          height: 180px;
          margin-top: 12px;
        }

        .bar-wrap {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          height: 100%;
        }

        .bar {
          width: 100%;
          max-width: 42px;
          border-radius: 999px 999px 10px 10px;
          background: linear-gradient(180deg, #9cc0ff, #4c77ff);
          box-shadow: 0 12px 24px rgba(69, 113, 255, 0.22);
          margin-top: auto;
        }

        .bar-wrap small {
          color: rgba(232, 238, 252, 0.55);
        }

        @media (max-width: 1200px) {
          .stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .content-grid {
            grid-template-columns: 1fr;
          }

          .topbar {
            flex-direction: column;
          }

          .top-actions {
            align-items: flex-start;
          }
        }

        @media (max-width: 720px) {
          .shell {
            padding: 18px;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .video {
            height: 280px;
          }

          .video-placeholder {
            height: 280px;
          }
        }
      `}</style>
    </>
  );
}