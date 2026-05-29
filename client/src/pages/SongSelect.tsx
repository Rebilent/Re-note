// ============================================================
// BEAT EDGE - Song Select Screen
// Design: Cyberpunk Neon - card carousel with HUD elements
// ============================================================
import { useState, useEffect } from "react";
import type { SongData, GameSettings } from "@/lib/gameTypes";
import { SONGS } from "@/lib/chartData";

interface SongSelectProps {
  settings: GameSettings;
  onSelect: (song: SongData) => void;
  onSettings: () => void;
  onBack: () => void;
}

const DIFFICULTY_COLORS = {
  EASY:   { bg: "#0066ff", glow: "rgba(0,102,255,0.6)",   label: "EASY"   },
  NORMAL: { bg: "#00e5ff", glow: "rgba(0,229,255,0.6)",   label: "NORMAL" },
  HARD:   { bg: "#a855f7", glow: "rgba(168,85,247,0.6)",  label: "HARD"   },
  EXPERT: { bg: "#ff2d78", glow: "rgba(255,45,120,0.6)",  label: "EXPERT" },
};

export default function SongSelect({ settings, onSelect, onSettings, onBack }: SongSelectProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        setSelectedIdx(i => (i - 1 + SONGS.length) % SONGS.length);
      } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        setSelectedIdx(i => (i + 1) % SONGS.length);
      } else if (e.key === "Enter" || e.key === " ") {
        onSelect(SONGS[selectedIdx]);
      } else if (e.key === "Escape") {
        onBack();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedIdx, onSelect, onBack]);

  const selected = SONGS[selectedIdx];
  const diff = DIFFICULTY_COLORS[selected.difficulty];

  return (
    <div
      className="relative w-full h-full flex flex-col overflow-hidden"
      style={{
        background: "linear-gradient(180deg, #050510 0%, #0a0520 50%, #050510 100%)",
      }}
    >
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-30"
        style={{
          backgroundImage: `url(https://d2xsxph8kpxj0f.cloudfront.net/310519663710896640/d8Pzi3yp4jJQ2wsgEWZsf5/song-select-bg-EFzAGpywAFqMFRhN4NiWZo.webp)`,
        }}
      />
      <div className="absolute inset-0 bg-black/40" />

      {/* Scanlines */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.04) 3px, rgba(0,0,0,0.04) 6px)",
        }}
      />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-3 pb-2">
        <button
          className="text-white/60 hover:text-white transition-colors font-mono text-sm flex items-center gap-2"
          style={{ fontFamily: "'Orbitron', monospace", fontSize: "11px" }}
          onClick={onBack}
        >
          <span>◀</span> BACK
        </button>
        <div
          className="text-white font-bold tracking-widest"
          style={{ fontFamily: "'Orbitron', monospace", fontSize: "clamp(12px, 3vw, 18px)", textShadow: "0 0 15px rgba(255,45,120,0.8)" }}
        >
          SONG SELECT
        </div>
        <button
          className="text-white/60 hover:text-cyan-400 transition-colors font-mono text-sm flex items-center gap-1"
          style={{ fontFamily: "'Orbitron', monospace", fontSize: "11px" }}
          onClick={onSettings}
        >
          ⚙ OPT
        </button>
      </div>

      {/* Neon divider */}
      <div
        className="relative z-10 mx-4 h-px"
        style={{ background: "linear-gradient(90deg, transparent, #ff2d78, #00e5ff, transparent)" }}
      />

      {/* Song cards carousel */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-4 px-4 py-4 overflow-hidden">
        {/* Cards row */}
        <div className="flex items-center justify-center gap-3 w-full overflow-x-auto pb-2"
          style={{ scrollbarWidth: "none" }}
        >
          {SONGS.map((song, idx) => {
            const isSelected = idx === selectedIdx;
            const d = DIFFICULTY_COLORS[song.difficulty];
            return (
              <div
                key={song.id}
                className="flex-shrink-0 cursor-pointer transition-all duration-300 rounded-lg overflow-hidden"
                style={{
                  width: isSelected ? "clamp(140px, 35vw, 180px)" : "clamp(90px, 22vw, 120px)",
                  height: isSelected ? "clamp(160px, 42vw, 210px)" : "clamp(110px, 28vw, 140px)",
                  border: isSelected ? `2px solid ${d.bg}` : "2px solid rgba(255,255,255,0.1)",
                  boxShadow: isSelected ? `0 0 20px ${d.glow}, 0 0 40px ${d.glow}` : "none",
                  transform: isSelected ? "scale(1.05)" : "scale(0.95)",
                  opacity: isSelected ? 1 : 0.6,
                }}
                onClick={() => {
                  if (isSelected) onSelect(song);
                  else setSelectedIdx(idx);
                }}
              >
                {/* Cover art */}
                <div
                  className="w-full h-full flex flex-col items-center justify-end p-2"
                  style={{ background: song.coverColor }}
                >
                  {/* Difficulty badge */}
                  <div
                    className="px-2 py-0.5 rounded text-white font-bold text-center w-full"
                    style={{
                      background: d.bg + "cc",
                      fontFamily: "'Orbitron', monospace",
                      fontSize: "clamp(7px, 1.5vw, 10px)",
                      letterSpacing: "0.1em",
                    }}
                  >
                    {d.label} {song.difficultyLevel}
                  </div>
                  <div
                    className="text-white font-bold text-center mt-1 truncate w-full"
                    style={{ fontFamily: "'Orbitron', monospace", fontSize: "clamp(8px, 1.8vw, 11px)" }}
                  >
                    {song.title}
                  </div>
                  <div
                    className="text-white/60 text-center truncate w-full"
                    style={{ fontFamily: "monospace", fontSize: "clamp(7px, 1.5vw, 9px)" }}
                  >
                    {song.artist}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected song info panel */}
        <div
          className="w-full max-w-sm rounded-lg p-3 flex flex-col gap-2"
          style={{
            background: "rgba(0,0,0,0.7)",
            border: `1px solid ${diff.bg}44`,
            boxShadow: `0 0 20px ${diff.glow}`,
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div
                className="text-white font-bold truncate"
                style={{ fontFamily: "'Orbitron', monospace", fontSize: "clamp(12px, 3vw, 16px)" }}
              >
                {selected.title}
              </div>
              <div className="text-white/50 font-mono text-xs truncate">{selected.artist}</div>
            </div>
            <div
              className="px-2 py-1 rounded text-white font-bold flex-shrink-0"
              style={{
                background: diff.bg,
                fontFamily: "'Orbitron', monospace",
                fontSize: "clamp(8px, 1.8vw, 11px)",
                boxShadow: `0 0 10px ${diff.glow}`,
              }}
            >
              {diff.label} {selected.difficultyLevel}
            </div>
          </div>

          {/* Stats row */}
          <div className="flex gap-4 text-xs font-mono">
            <div className="flex flex-col items-center">
              <span className="text-cyan-400/60 tracking-widest" style={{ fontSize: "9px" }}>BPM</span>
              <span className="text-white font-bold">{selected.bpm}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-cyan-400/60 tracking-widest" style={{ fontSize: "9px" }}>NOTES</span>
              <span className="text-white font-bold">{selected.notes.length}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-cyan-400/60 tracking-widest" style={{ fontSize: "9px" }}>TIME</span>
              <span className="text-white font-bold">
                {Math.floor(selected.duration / 60000)}:{String(Math.floor((selected.duration % 60000) / 1000)).padStart(2, "0")}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-cyan-400/60 tracking-widest" style={{ fontSize: "9px" }}>GENRE</span>
              <span className="text-white font-bold text-xs">{selected.genre}</span>
            </div>
          </div>

          {/* Difficulty bar */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-white/40 font-mono" style={{ fontSize: "9px" }}>DIFFICULTY</span>
              <span className="font-mono" style={{ color: diff.bg, fontSize: "9px" }}>{selected.difficultyLevel}/15</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${(selected.difficultyLevel / 15) * 100}%`,
                  background: diff.bg,
                  boxShadow: `0 0 8px ${diff.glow}`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Play button */}
        <button
          className="w-full max-w-sm py-3 rounded-lg font-bold text-white tracking-widest transition-all duration-200 active:scale-95"
          style={{
            fontFamily: "'Orbitron', monospace",
            fontSize: "clamp(12px, 3vw, 16px)",
            background: `linear-gradient(135deg, ${diff.bg}cc, ${diff.bg}88)`,
            border: `2px solid ${diff.bg}`,
            boxShadow: `0 0 20px ${diff.glow}`,
          }}
          onClick={() => onSelect(selected)}
        >
          ▶ PLAY
        </button>

        {/* Key hints */}
        <div className="text-white/25 font-mono text-center" style={{ fontSize: "10px" }}>
          ← → to select · ENTER to play · ESC to go back
        </div>
      </div>
    </div>
  );
}
