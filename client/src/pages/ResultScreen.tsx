// ============================================================
// BEAT EDGE - Result Screen
// Design: Cyberpunk Neon - grade reveal with stats
// ============================================================
import { useEffect, useState } from "react";
import type { GameScore, SongData } from "@/lib/gameTypes";
import { formatScore, formatAccuracy, getGrade } from "@/lib/gameEngine";

interface ResultScreenProps {
  score: GameScore;
  song: SongData;
  onRetry: () => void;
  onBack: () => void;
}

const GRADE_STYLES: Record<string, { color: string; glow: string; label: string }> = {
  "S+": { color: "#ffd700", glow: "rgba(255,215,0,0.8)",   label: "PERFECT CLEAR" },
  "S":  { color: "#ffd700", glow: "rgba(255,215,0,0.6)",   label: "FULL COMBO" },
  "A":  { color: "#00e5ff", glow: "rgba(0,229,255,0.6)",   label: "EXCELLENT" },
  "B":  { color: "#a855f7", glow: "rgba(168,85,247,0.6)",  label: "GREAT" },
  "C":  { color: "#a3e635", glow: "rgba(163,230,53,0.6)",  label: "GOOD" },
  "D":  { color: "#f97316", glow: "rgba(249,115,22,0.6)",  label: "CLEAR" },
  "F":  { color: "#ef4444", glow: "rgba(239,68,68,0.6)",   label: "FAILED" },
};

export default function ResultScreen({ score, song, onRetry, onBack }: ResultScreenProps) {
  const [visible, setVisible] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const grade = getGrade(score.accuracy);
  const gradeStyle = GRADE_STYLES[grade] ?? GRADE_STYLES["C"];

  useEffect(() => {
    const t1 = setTimeout(() => setVisible(true), 100);
    const t2 = setTimeout(() => setShowStats(true), 600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden"
      style={{ background: "linear-gradient(180deg, #050510 0%, #0a0520 60%, #050510 100%)" }}
    >
      {/* Scanlines */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.05) 3px, rgba(0,0,0,0.05) 6px)",
        }}
      />

      {/* Glow background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at center, ${gradeStyle.glow} 0%, transparent 60%)`,
          opacity: visible ? 0.15 : 0,
          transition: "opacity 1s",
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-4 w-full max-w-sm px-4">
        {/* Song title */}
        <div
          className="text-center transition-all duration-500"
          style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(-10px)" }}
        >
          <div className="text-white/40 font-mono text-xs tracking-widest mb-1">RESULT</div>
          <div
            className="text-white font-bold truncate"
            style={{ fontFamily: "'Orbitron', monospace", fontSize: "clamp(13px, 3.5vw, 18px)" }}
          >
            {song.title}
          </div>
          <div className="text-white/50 font-mono text-xs">{song.artist}</div>
        </div>

        {/* Grade */}
        <div
          className="flex flex-col items-center transition-all duration-700"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "scale(1)" : "scale(0.5)",
            transitionDelay: "0.2s",
          }}
        >
          <div
            className="font-black"
            style={{
              fontFamily: "'Orbitron', monospace",
              fontSize: "clamp(60px, 18vw, 100px)",
              color: gradeStyle.color,
              textShadow: `0 0 30px ${gradeStyle.glow}, 0 0 60px ${gradeStyle.glow}`,
              lineHeight: 1,
            }}
          >
            {grade}
          </div>
          <div
            className="tracking-widest font-bold"
            style={{
              fontFamily: "'Orbitron', monospace",
              fontSize: "clamp(9px, 2vw, 12px)",
              color: gradeStyle.color,
              textShadow: `0 0 10px ${gradeStyle.glow}`,
            }}
          >
            {gradeStyle.label}
          </div>
        </div>

        {/* Score */}
        <div
          className="text-center transition-all duration-500"
          style={{ opacity: showStats ? 1 : 0, transitionDelay: "0.1s" }}
        >
          <div className="text-white/40 font-mono text-xs tracking-widest">SCORE</div>
          <div
            className="text-white font-bold"
            style={{
              fontFamily: "'Orbitron', monospace",
              fontSize: "clamp(24px, 7vw, 40px)",
              textShadow: "0 0 15px rgba(0,229,255,0.6)",
            }}
          >
            {formatScore(score.score)}
          </div>
        </div>

        {/* Stats grid */}
        <div
          className="w-full rounded-lg p-3 transition-all duration-500"
          style={{
            background: "rgba(0,0,0,0.6)",
            border: "1px solid rgba(255,255,255,0.1)",
            opacity: showStats ? 1 : 0,
            transform: showStats ? "translateY(0)" : "translateY(10px)",
          }}
        >
          {/* Accuracy & Combo row */}
          <div className="flex justify-around mb-3">
            <div className="flex flex-col items-center">
              <span className="text-cyan-400/60 font-mono tracking-widest" style={{ fontSize: "9px" }}>ACCURACY</span>
              <span
                className="text-white font-bold"
                style={{ fontFamily: "'Orbitron', monospace", fontSize: "clamp(14px, 3.5vw, 20px)" }}
              >
                {formatAccuracy(score.accuracy)}
              </span>
            </div>
            <div className="w-px bg-white/10" />
            <div className="flex flex-col items-center">
              <span className="text-cyan-400/60 font-mono tracking-widest" style={{ fontSize: "9px" }}>MAX COMBO</span>
              <span
                className="text-white font-bold"
                style={{ fontFamily: "'Orbitron', monospace", fontSize: "clamp(14px, 3.5vw, 20px)" }}
              >
                {score.maxCombo}x
              </span>
            </div>
          </div>

          {/* Judgment breakdown */}
          <div className="grid grid-cols-5 gap-1">
            {[
              { label: "PERFECT", count: score.perfect, color: "#ffd700" },
              { label: "GREAT",   count: score.great,   color: "#00e5ff" },
              { label: "GOOD",    count: score.good,    color: "#a3e635" },
              { label: "BAD",     count: score.bad,     color: "#f97316" },
              { label: "MISS",    count: score.miss,    color: "#ef4444" },
            ].map(({ label, count, color }) => (
              <div key={label} className="flex flex-col items-center rounded p-1" style={{ background: color + "11" }}>
                <span className="font-mono font-bold" style={{ color, fontSize: "clamp(10px, 2.5vw, 14px)" }}>
                  {count}
                </span>
                <span className="text-white/40 font-mono" style={{ fontSize: "7px", letterSpacing: "0.05em" }}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div
          className="flex gap-3 w-full transition-all duration-500"
          style={{ opacity: showStats ? 1 : 0, transitionDelay: "0.3s" }}
        >
          <button
            className="flex-1 py-3 rounded-lg font-bold text-white tracking-widest transition-all duration-200 active:scale-95"
            style={{
              fontFamily: "'Orbitron', monospace",
              fontSize: "clamp(10px, 2.5vw, 13px)",
              background: "rgba(0,229,255,0.15)",
              border: "2px solid rgba(0,229,255,0.5)",
              boxShadow: "0 0 15px rgba(0,229,255,0.3)",
            }}
            onClick={onRetry}
          >
            ↺ RETRY
          </button>
          <button
            className="flex-1 py-3 rounded-lg font-bold text-white tracking-widest transition-all duration-200 active:scale-95"
            style={{
              fontFamily: "'Orbitron', monospace",
              fontSize: "clamp(10px, 2.5vw, 13px)",
              background: "rgba(255,45,120,0.15)",
              border: "2px solid rgba(255,45,120,0.5)",
              boxShadow: "0 0 15px rgba(255,45,120,0.3)",
            }}
            onClick={onBack}
          >
            ◀ MENU
          </button>
        </div>
      </div>
    </div>
  );
}
