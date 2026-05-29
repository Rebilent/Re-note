// ============================================================
// BEAT EDGE - Gameplay Screen
// Design: Cyberpunk Neon - HUD overlay on canvas game (16:9 Aspect Fixed)
// ============================================================
import { useEffect, useCallback, useRef } from "react";
import type { SongData, GameSettings, Lane } from "@/lib/gameTypes";
import { LANE_COLORS } from "@/lib/gameTypes";
import { formatScore, formatAccuracy, getGrade } from "@/lib/gameEngine";
import { useGameplay } from "@/hooks/useGameplay";
import GameCanvas from "@/components/GameCanvas";

interface GamePlayProps {
  song: SongData;
  settings: GameSettings;
  onBack: () => void;
  onFinish: (score: import("@/lib/gameTypes").GameScore) => void;
}

const KEY_TO_LANE: Record<string, Lane> = {
  d: 0, D: 0,
  f: 1, F: 1,
  j: 2, J: 2,
  k: 3, K: 3,
};

export default function GamePlay({ song, settings, onBack, onFinish }: GamePlayProps) {
  const { state, handleLaneInput, startGame, pauseGame, resumeGame, stopGame, setCanvasRef } =
    useGameplay(song, settings);

  const pressedKeys = useRef<Set<string>>(new Set());
  const touchLanes = useRef<Map<number, Lane>>(new Map());
  const containerRef = useRef<HTMLDivElement>(null);

  // Start game on mount - immediately start
  useEffect(() => {
    startGame();
    return () => {
      stopGame();
    };
  }, [startGame, stopGame]);

  // Handle finish
  useEffect(() => {
    if (state.isFinished) {
      setTimeout(() => onFinish(state.score), 1000);
    }
  }, [state.isFinished, state.score, onFinish]);

  // Keyboard input
  useEffect(() => {
    const keyMap = settings.keyBindings;
    const laneMap: Record<string, Lane> = {
      [keyMap.lane0]: 0,
      [keyMap.lane1]: 1,
      [keyMap.lane2]: 2,
      [keyMap.lane3]: 3,
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();

      if (key === "escape") {
        if (state.isPlaying && !state.isPaused) pauseGame();
        else if (state.isPaused) resumeGame();
        return;
      }

      const lane = laneMap[key];
      if (lane !== undefined && !pressedKeys.current.has(key)) {
        pressedKeys.current.add(key);
        handleLaneInput(lane, true);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      pressedKeys.current.delete(key);
      const lane = laneMap[key];
      if (lane !== undefined) {
        handleLaneInput(lane, false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [settings, handleLaneInput, pauseGame, resumeGame, state.isPlaying, state.isPaused]);

  // Touch input
  const getLanefromX = useCallback((x: number, containerWidth: number): Lane => {
    const margin = containerWidth * 0.05;
    const totalW = containerWidth - margin * 2;
    const laneW = totalW / 4;
    const relX = x - margin;
    const lane = Math.floor(relX / laneW);
    return Math.max(0, Math.min(3, lane)) as Lane;
  }, []);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    Array.from(e.changedTouches).forEach(touch => {
      const lane = getLanefromX(touch.clientX - rect.left, rect.width);
      touchLanes.current.set(touch.identifier, lane);
      handleLaneInput(lane, true);
    });
  }, [getLanefromX, handleLaneInput]);

  const onTouchEnd = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    Array.from(e.changedTouches).forEach(touch => {
      const lane = touchLanes.current.get(touch.identifier);
      if (lane !== undefined) {
        handleLaneInput(lane, false);
        touchLanes.current.delete(touch.identifier);
      }
    });
  }, [handleLaneInput]);

  const { score } = state;
  const progress = song.duration > 0 ? Math.min(1, state.currentTime / song.duration) : 0;

  return (
    // 🛠️ 親の背景を真っ黒にし、中央に16:9のボックスを配置するよう最適化
    <div className="w-full h-full bg-black flex items-center justify-center p-2">
      <div 
        className="relative w-full max-w-5xl aspect-[16/9] bg-zinc-950 overflow-hidden select-none border border-white/10 rounded-lg shadow-2xl" 
        ref={containerRef}
      >
        {/* Game Canvas */}
        <div
          className="absolute inset-0"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          onTouchCancel={onTouchEnd}
        >
          <GameCanvas
            notes={state.visibleNotes}
            hitEffects={state.hitEffects}
            laneFlashes={state.laneFlashes}
            currentTime={state.currentTime}
            settings={settings}
            combo={score.combo}
            onCanvasReady={setCanvasRef}
          />
        </div>

        {/* HUD Overlay */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Top HUD */}
          <div className="absolute top-0 left-0 right-0 flex items-start justify-between px-4 pt-3 gap-2 bg-gradient-to-b from-black/60 to-transparent">
            {/* Score */}
            <div className="flex flex-col items-start">
              <div className="text-[10px] text-cyan-400/60 font-mono tracking-widest">SCORE</div>
              <div
                className="font-mono text-white leading-none"
                style={{
                  fontFamily: "'Orbitron', monospace",
                  fontSize: "clamp(14px, 2.5vw, 24px)",
                  textShadow: "0 0 10px rgba(0,229,255,0.8)",
                }}
              >
                {formatScore(score.score)}
              </div>
            </div>

            {/* Song info center */}
            <div className="flex flex-col items-center flex-1">
              <div
                className="text-white/90 font-bold truncate max-w-[300px]"
                style={{ fontFamily: "'Orbitron', monospace", fontSize: "clamp(11px, 1.8vw, 16px)" }}
              >
                {song.title}
              </div>
              {/* Progress bar */}
              <div className="w-full max-w-[24px] md:max-w-[250px] h-1 bg-white/10 rounded-full mt-1 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-100"
                  style={{
                    width: `${progress * 100}%`,
                    background: "linear-gradient(90deg, #ff2d78, #00e5ff, #a855f7)",
                    boxShadow: "0 0 6px rgba(0,229,255,0.6)",
                  }}
                />
              </div>
            </div>

            {/* Accuracy */}
            <div className="flex flex-col items-end">
              <div className="text-[10px] text-cyan-400/60 font-mono tracking-widest">ACC</div>
              <div
                className="font-mono text-white leading-none"
                style={{
                  fontFamily: "'Orbitron', monospace",
                  fontSize: "clamp(12px, 2vw, 20px)",
                  textShadow: "0 0 8px rgba(0,229,255,0.6)",
                }}
              >
                {formatAccuracy(score.accuracy)}
              </div>
            </div>
          </div>

          {/* Judgment counts (bottom left) */}
          <div
            className="absolute bottom-4 left-4 flex flex-col gap-0.5 bg-black/30 p-2 rounded backdrop-blur-xs"
            style={{ fontSize: "clamp(9px, 1.5vw, 12px)" }}
          >
            {[
              { label: "PERFECT", count: score.perfect, color: "#ffd700" },
              { label: "GREAT",   count: score.great,   color: "#00e5ff" },
              { label: "GOOD",    count: score.good,    color: "#a3e635" },
              { label: "BAD",     count: score.bad,     color: "#f97316" },
              { label: "MISS",    count: score.miss,    color: "#ef4444" },
            ].map(({ label, count, color }) => (
              <div key={label} className="flex items-center gap-1.5">
                <span style={{ color, fontFamily: "'Orbitron', monospace", fontSize: "0.7em" }}>
                  {label}
                </span>
                <span className="text-white/70 font-mono">{count}</span>
              </div>
            ))}
          </div>

          {/* Key hints (bottom, above buttons) */}
          <div
            className="absolute flex gap-0"
            style={{
              bottom: "14%",
              left: "5%",
              right: "5%",
            }}
          >
            {[0, 1, 2, 3].map(i => (
              <div
                key={i}
                className="flex-1 flex items-center justify-center"
                style={{ height: "clamp(20px, 3vw, 30px)" }}
              >
                <span
                  className="font-mono text-xs uppercase bg-black/40 px-1.5 py-0.5 rounded"
                  style={{
                    color: LANE_COLORS[i] + "D0",
                    fontFamily: "'Orbitron', monospace",
                    fontSize: "clamp(9px, 1.2vw, 13px)",
                  }}
                >
                  {[settings.keyBindings.lane0, settings.keyBindings.lane1,
                    settings.keyBindings.lane2, settings.keyBindings.lane3][i].toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Pause overlay */}
        {state.isPaused && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20 backdrop-blur-sm">
            <div
              className="text-white text-4xl font-bold mb-8"
              style={{ fontFamily: "'Orbitron', monospace", textShadow: "0 0 20px rgba(0,229,255,0.8)" }}
            >
              PAUSED
            </div>
            <div className="flex gap-4">
              <button
                className="px-6 py-3 rounded text-white font-bold border border-cyan-400/50 hover:bg-cyan-400/20 transition-colors pointer-events-auto"
                style={{ fontFamily: "'Orbitron', monospace" }}
                onClick={resumeGame}
              >
                RESUME
              </button>
              <button
                className="px-6 py-3 rounded text-white font-bold border border-pink-500/50 hover:bg-pink-500/20 transition-colors pointer-events-auto"
                style={{ fontFamily: "'Orbitron', monospace" }}
                onClick={() => { stopGame(); onBack(); }}
              >
                QUIT
              </button>
            </div>
            <div className="mt-6 text-white/40 text-sm font-mono">Press ESC to resume</div>
          </div>
        )}

        {/* Touch lane buttons (mobile) */}
        {state.isPlaying && !state.isPaused && (
          <div
            className="absolute bottom-0 left-[5%] right-[5%] flex"
            style={{ height: "20%", zIndex: 5 }}
          >
            {[0, 1, 2, 3].map(lane => (
              <div
                key={lane}
                className="flex-1 relative cursor-pointer hover:bg-white/5 transition-colors"
                onPointerDown={e => {
                  e.preventDefault();
                  handleLaneInput(lane as Lane, true);
                }}
                onPointerUp={e => {
                  e.preventDefault();
                  handleLaneInput(lane as Lane, false);
                }}
                onPointerLeave={e => {
                  e.preventDefault();
                  handleLaneInput(lane as Lane, false);
                }}
                style={{ touchAction: "none" }}
              />
            ))}
          </div>
        )}

        {/* Pause button (mobile) */}
        {state.isPlaying && !state.isPaused && (
          <button
            className="absolute top-3 right-4 z-10 w-9 h-9 flex items-center justify-center rounded border border-white/20 bg-black/60 text-white/60 hover:text-white hover:border-white/40 transition-colors"
            onClick={pauseGame}
            style={{ touchAction: "manipulation" }}
          >
            <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor">
              <rect x="0" y="0" width="4" height="14" rx="1"/>
              <rect x="8" y="0" width="4" height="14" rx="1"/>
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}