// ============================================================
// BEAT EDGE - Title Screen
// Design: Cyberpunk Neon - full-bleed hero with animated elements
// ============================================================
import { useEffect, useState } from "react";

interface TitleScreenProps {
  onStart: () => void;
}

export default function TitleScreen({ onStart }: TitleScreenProps) {
  const [pulse, setPulse] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    const interval = setInterval(() => setPulse(p => !p), 800);
    return () => { clearTimeout(t); clearInterval(interval); };
  }, []);

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden cursor-pointer select-none"
      onClick={onStart}
      onKeyDown={e => (e.key === "Enter" || e.key === " ") && onStart()}
      tabIndex={0}
      role="button"
      aria-label="Start game"
    >
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(https://d2xsxph8kpxj0f.cloudfront.net/310519663710896640/d8Pzi3yp4jJQ2wsgEWZsf5/title-bg-FsAUKCbFrJf8J4aEi7ME68.webp)`,
        }}
      />
      {/* Dark overlay - very strong to hide bg image text */}
      <div className="absolute inset-0" style={{ background: 'rgba(5,5,20,0.78)' }} />

      {/* Scanline effect */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)",
        }}
      />

      {/* Content */}
      <div
        className="relative z-10 flex flex-col items-center gap-4 transition-all duration-700"
        style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(20px)" }}
      >
        {/* Game title */}
        <div className="flex flex-col items-center gap-1">
          <div
            className="font-black tracking-wider"
            style={{
              fontFamily: "'Orbitron', monospace",
              fontSize: "clamp(36px, 10vw, 80px)",
              background: "linear-gradient(135deg, #ff2d78 0%, #ffffff 40%, #00e5ff 70%, #a855f7 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              textShadow: "none",
              filter: "drop-shadow(0 0 20px rgba(0,229,255,0.5))",
              lineHeight: 1,
            }}
          >
            BEAT EDGE
          </div>
          <div
            className="tracking-[0.4em] text-cyan-300/80 font-light"
            style={{
              fontFamily: "'Orbitron', monospace",
              fontSize: "clamp(10px, 2.5vw, 16px)",
            }}
          >
            RHYTHM REBORN
          </div>
        </div>

        {/* Neon divider */}
        <div
          className="w-48 h-px"
          style={{
            background: "linear-gradient(90deg, transparent, #00e5ff, #ff2d78, transparent)",
            boxShadow: "0 0 8px rgba(0,229,255,0.6)",
          }}
        />

        {/* Press to start */}
        <div
          className="mt-4 tracking-[0.3em] font-bold transition-opacity duration-300"
          style={{
            fontFamily: "'Orbitron', monospace",
            fontSize: "clamp(11px, 2.5vw, 16px)",
            color: pulse ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.4)",
            textShadow: pulse ? "0 0 15px rgba(0,229,255,0.8)" : "none",
          }}
        >
          PRESS ANY KEY TO START
        </div>
      </div>

      {/* Corner decorations */}
      <div className="absolute top-4 left-4 text-cyan-400/40 font-mono text-xs tracking-widest" style={{ fontFamily: "monospace" }}>
        VER 1.0.0
      </div>
      <div className="absolute top-4 right-4 text-cyan-400/40 font-mono text-xs tracking-widest" style={{ fontFamily: "monospace" }}>
        4K MODE
      </div>
      <div className="absolute bottom-4 left-4 text-white/20 font-mono text-xs">
        © BEAT EDGE
      </div>
      <div className="absolute bottom-4 right-4 text-cyan-400/30 font-mono text-xs">
        PC / MOBILE
      </div>

      {/* Animated corner brackets */}
      {[
        { pos: "top-3 left-3", border: "border-t-2 border-l-2" },
        { pos: "top-3 right-3", border: "border-t-2 border-r-2" },
        { pos: "bottom-3 left-3", border: "border-b-2 border-l-2" },
        { pos: "bottom-3 right-3", border: "border-b-2 border-r-2" },
      ].map(({ pos, border }, i) => (
        <div
          key={i}
          className={`absolute ${pos} w-8 h-8 ${border} border-cyan-400/40`}
          style={{
            transition: "opacity 0.8s",
            opacity: visible ? 1 : 0,
            transitionDelay: `${i * 0.1}s`,
          }}
        />
      ))}
    </div>
  );
}
