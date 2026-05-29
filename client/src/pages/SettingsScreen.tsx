// ============================================================
// BEAT EDGE - Settings Screen
// Design: Cyberpunk Neon - HUD-style settings panel
// ============================================================
import { useState } from "react";
import type { GameSettings } from "@/lib/gameTypes";
import { DEFAULT_SETTINGS } from "@/lib/gameTypes";

interface SettingsScreenProps {
  settings: GameSettings;
  onSave: (settings: GameSettings) => void;
  onBack: () => void;
}

function Slider({
  label, value, min, max, step, onChange, unit = "", color = "#00e5ff"
}: {
  label: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void; unit?: string; color?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-center">
        <span className="text-white/60 font-mono tracking-widest" style={{ fontSize: "10px" }}>{label}</span>
        <span className="text-white font-mono font-bold" style={{ fontSize: "12px", color }}>
          {value}{unit}
        </span>
      </div>
      <div className="relative h-2 bg-white/10 rounded-full overflow-hidden">
        <div
          className="absolute left-0 top-0 h-full rounded-full"
          style={{
            width: `${((value - min) / (max - min)) * 100}%`,
            background: color,
            boxShadow: `0 0 6px ${color}`,
          }}
        />
      </div>
      <input
        type="range"
        min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="absolute opacity-0 w-full h-2 cursor-pointer"
        style={{ marginTop: "-8px" }}
      />
    </div>
  );
}

function KeyBind({ label, value, color, onRebind }: {
  label: string; value: string; color: string; onRebind: (key: string) => void;
}) {
  const [waiting, setWaiting] = useState(false);

  const startRebind = () => {
    setWaiting(true);
    const handler = (e: KeyboardEvent) => {
      e.preventDefault();
      if (e.key !== "Escape") onRebind(e.key.toLowerCase());
      setWaiting(false);
      window.removeEventListener("keydown", handler);
    };
    window.addEventListener("keydown", handler);
  };

  return (
    <div className="flex items-center justify-between">
      <span className="text-white/60 font-mono text-xs">{label}</span>
      <button
        className="px-3 py-1 rounded font-mono font-bold text-xs transition-all"
        style={{
          background: waiting ? color + "33" : "rgba(255,255,255,0.05)",
          border: `1px solid ${waiting ? color : "rgba(255,255,255,0.15)"}`,
          color: waiting ? color : "white",
          boxShadow: waiting ? `0 0 10px ${color}` : "none",
          minWidth: "48px",
        }}
        onClick={startRebind}
      >
        {waiting ? "..." : value.toUpperCase()}
      </button>
    </div>
  );
}

export default function SettingsScreen({ settings, onSave, onBack }: SettingsScreenProps) {
  const [s, setS] = useState<GameSettings>({ ...settings });

  const update = <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
    setS(prev => ({ ...prev, [key]: value }));
  };

  const updateKeyBinding = (lane: keyof GameSettings["keyBindings"], key: string) => {
    setS(prev => ({ ...prev, keyBindings: { ...prev.keyBindings, [lane]: key } }));
  };

  return (
    <div
      className="relative w-full h-full flex flex-col overflow-hidden"
      style={{ background: "linear-gradient(180deg, #050510 0%, #0a0520 100%)" }}
    >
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
          className="text-white/60 hover:text-white transition-colors font-mono text-xs flex items-center gap-2"
          style={{ fontFamily: "'Orbitron', monospace" }}
          onClick={onBack}
        >
          ◀ BACK
        </button>
        <div
          className="text-white font-bold tracking-widest"
          style={{ fontFamily: "'Orbitron', monospace", fontSize: "clamp(12px, 3vw, 18px)", textShadow: "0 0 15px rgba(0,229,255,0.8)" }}
        >
          OPTIONS
        </div>
        <button
          className="text-xs font-mono text-white/40 hover:text-white/70 transition-colors"
          onClick={() => setS({ ...DEFAULT_SETTINGS })}
        >
          RESET
        </button>
      </div>

      <div
        className="relative z-10 mx-4 h-px"
        style={{ background: "linear-gradient(90deg, transparent, #00e5ff, #ff2d78, transparent)" }}
      />

      {/* Settings content */}
      <div className="relative z-10 flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-5">

        {/* Gameplay */}
        <section>
          <div className="text-cyan-400/80 font-mono tracking-widest mb-3" style={{ fontSize: "10px" }}>
            // GAMEPLAY
          </div>
          <div className="flex flex-col gap-4 p-3 rounded-lg" style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center">
                <span className="text-white/60 font-mono tracking-widest" style={{ fontSize: "10px" }}>NOTE SPEED</span>
                <span className="text-white font-mono font-bold" style={{ fontSize: "12px", color: "#00e5ff" }}>
                  {s.noteSpeed.toFixed(1)}x
                </span>
              </div>
              <div className="relative">
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${((s.noteSpeed - 1) / 9) * 100}%`,
                      background: "#00e5ff",
                      boxShadow: "0 0 6px #00e5ff",
                    }}
                  />
                </div>
                <input
                  type="range" min={1} max={10} step={0.5} value={s.noteSpeed}
                  onChange={e => update("noteSpeed", Number(e.target.value))}
                  className="absolute inset-0 opacity-0 w-full cursor-pointer"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center">
                <span className="text-white/60 font-mono tracking-widest" style={{ fontSize: "10px" }}>NOTE SIZE</span>
                <span className="text-white font-mono font-bold" style={{ fontSize: "12px", color: "#a855f7" }}>
                  {s.noteSize.toFixed(1)}x
                </span>
              </div>
              <div className="relative">
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${((s.noteSize - 0.5) / 1.5) * 100}%`,
                      background: "#a855f7",
                      boxShadow: "0 0 6px #a855f7",
                    }}
                  />
                </div>
                <input
                  type="range" min={0.5} max={2.0} step={0.1} value={s.noteSize}
                  onChange={e => update("noteSize", Number(e.target.value))}
                  className="absolute inset-0 opacity-0 w-full cursor-pointer"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center">
                <span className="text-white/60 font-mono tracking-widest" style={{ fontSize: "10px" }}>TIMING OFFSET</span>
                <span className="text-white font-mono font-bold" style={{ fontSize: "12px", color: "#ff2d78" }}>
                  {s.offset > 0 ? "+" : ""}{s.offset}ms
                </span>
              </div>
              <div className="relative">
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="absolute top-0 h-full"
                    style={{
                      left: "50%",
                      width: `${(Math.abs(s.offset) / 200) * 50}%`,
                      transform: s.offset < 0 ? "translateX(-100%)" : "none",
                      background: "#ff2d78",
                      boxShadow: "0 0 6px #ff2d78",
                    }}
                  />
                </div>
                <input
                  type="range" min={-200} max={200} step={5} value={s.offset}
                  onChange={e => update("offset", Number(e.target.value))}
                  className="absolute inset-0 opacity-0 w-full cursor-pointer"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Audio */}
        <section>
          <div className="text-cyan-400/80 font-mono tracking-widest mb-3" style={{ fontSize: "10px" }}>
            // AUDIO
          </div>
          <div className="flex flex-col gap-4 p-3 rounded-lg" style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.08)" }}>
            {[
              { label: "MASTER VOLUME", key: "volume" as const, color: "#ffd700" },
              { label: "SFX VOLUME",    key: "sfxVolume" as const, color: "#00e5ff" },
            ].map(({ label, key, color }) => (
              <div key={key} className="flex flex-col gap-1">
                <div className="flex justify-between items-center">
                  <span className="text-white/60 font-mono tracking-widest" style={{ fontSize: "10px" }}>{label}</span>
                  <span className="text-white font-mono font-bold" style={{ fontSize: "12px", color }}>
                    {Math.round((s[key] as number) * 100)}%
                  </span>
                </div>
                <div className="relative">
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${(s[key] as number) * 100}%`, background: color, boxShadow: `0 0 6px ${color}` }}
                    />
                  </div>
                  <input
                    type="range" min={0} max={1} step={0.05} value={s[key] as number}
                    onChange={e => update(key, Number(e.target.value))}
                    className="absolute inset-0 opacity-0 w-full cursor-pointer"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Key bindings */}
        <section>
          <div className="text-cyan-400/80 font-mono tracking-widest mb-3" style={{ fontSize: "10px" }}>
            // KEY BINDINGS
          </div>
          <div className="flex flex-col gap-3 p-3 rounded-lg" style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.08)" }}>
            {[
              { label: "LANE 1 (LEFT)", key: "lane0" as const, color: "#ff2d78" },
              { label: "LANE 2",        key: "lane1" as const, color: "#00e5ff" },
              { label: "LANE 3",        key: "lane2" as const, color: "#a855f7" },
              { label: "LANE 4 (RIGHT)",key: "lane3" as const, color: "#0066ff" },
            ].map(({ label, key, color }) => (
              <KeyBind
                key={key}
                label={label}
                value={s.keyBindings[key]}
                color={color}
                onRebind={k => updateKeyBinding(key, k)}
              />
            ))}
            <div className="text-white/25 font-mono text-center mt-1" style={{ fontSize: "9px" }}>
              Click a key button then press the desired key
            </div>
          </div>
        </section>

        {/* Display */}
        <section>
          <div className="text-cyan-400/80 font-mono tracking-widest mb-3" style={{ fontSize: "10px" }}>
            // DISPLAY
          </div>
          <div className="flex flex-col gap-3 p-3 rounded-lg" style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <div className="flex items-center justify-between">
              <span className="text-white/60 font-mono tracking-widest" style={{ fontSize: "10px" }}>SHOW FPS</span>
              <button
                className="w-12 h-6 rounded-full transition-all duration-300 relative"
                style={{
                  background: s.showFPS ? "#00e5ff33" : "rgba(255,255,255,0.1)",
                  border: `1px solid ${s.showFPS ? "#00e5ff" : "rgba(255,255,255,0.2)"}`,
                  boxShadow: s.showFPS ? "0 0 10px rgba(0,229,255,0.4)" : "none",
                }}
                onClick={() => update("showFPS", !s.showFPS)}
              >
                <div
                  className="absolute top-0.5 w-5 h-5 rounded-full transition-all duration-300"
                  style={{
                    left: s.showFPS ? "calc(100% - 22px)" : "2px",
                    background: s.showFPS ? "#00e5ff" : "rgba(255,255,255,0.3)",
                    boxShadow: s.showFPS ? "0 0 6px #00e5ff" : "none",
                  }}
                />
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Save button */}
      <div className="relative z-10 px-4 pb-4 pt-2">
        <button
          className="w-full py-3 rounded-lg font-bold text-white tracking-widest transition-all duration-200 active:scale-95"
          style={{
            fontFamily: "'Orbitron', monospace",
            fontSize: "clamp(12px, 3vw, 14px)",
            background: "linear-gradient(135deg, rgba(0,229,255,0.3), rgba(0,102,255,0.3))",
            border: "2px solid rgba(0,229,255,0.5)",
            boxShadow: "0 0 20px rgba(0,229,255,0.3)",
          }}
          onClick={() => { onSave(s); onBack(); }}
        >
          SAVE & BACK
        </button>
      </div>
    </div>
  );
}
