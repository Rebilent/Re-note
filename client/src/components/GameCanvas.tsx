// ============================================================
// BEAT EDGE - Game Canvas Renderer
// Canvas-based rendering for the 4-lane rhythm game
// Design: Cyberpunk Neon - dark bg, cyan/magenta/blue neon lanes
// ============================================================
import { useEffect, useRef, useCallback } from "react";
import type { Note, HitEffect, LaneFlash, GameSettings } from "@/lib/gameTypes";
import { LANE_COLORS, LANE_GLOW_COLORS, JUDGMENT_COLORS } from "@/lib/gameTypes";
import { getNoteY } from "@/lib/gameEngine";

interface GameCanvasProps {
  notes: Note[];
  hitEffects: HitEffect[];
  laneFlashes: LaneFlash[];
  currentTime: number;
  settings: GameSettings;
  combo: number;
  onCanvasReady?: (canvas: HTMLCanvasElement) => void;
}

export default function GameCanvas({
  notes,
  hitEffects,
  laneFlashes,
  currentTime,
  settings,
  combo,
  onCanvasReady,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const lastRenderTime = useRef<number>(0);
  const fpsRef = useRef<number>(0);
  const fpsCountRef = useRef<number>(0);
  const fpsTimerRef = useRef<number>(0);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const now = performance.now();

    // FPS counter
    fpsCountRef.current++;
    if (now - fpsTimerRef.current >= 1000) {
      fpsRef.current = fpsCountRef.current;
      fpsCountRef.current = 0;
      fpsTimerRef.current = now;
    }

    // Layout constants
    const LANE_COUNT = 4;
    const LANE_MARGIN = W * 0.05;
    const TOTAL_LANE_W = W - LANE_MARGIN * 2;
    const LANE_W = TOTAL_LANE_W / LANE_COUNT;
    const JUDGE_LINE_Y = H * 0.82;
    const NOTE_H = Math.max(18, H * 0.035) * settings.noteSize;
    const NOTE_RADIUS = NOTE_H * 0.4;

    // ── Clear ──────────────────────────────────────────────
    ctx.clearRect(0, 0, W, H);

    // ── Background ─────────────────────────────────────────
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, "rgba(3, 3, 15, 1)");
    bgGrad.addColorStop(0.5, "rgba(6, 4, 20, 1)");
    bgGrad.addColorStop(1, "rgba(2, 2, 12, 1)");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // ── Background image (dim) ─────────────────────────────
    if ((render as any)._bgImg?.complete) {
      ctx.globalAlpha = 0.12;
      ctx.drawImage((render as any)._bgImg, 0, 0, W, H);
      ctx.globalAlpha = 1;
    } else if (!(render as any)._bgImg) {
      const img = new Image();
      img.src = "https://d2xsxph8kpxj0f.cloudfront.net/310519663710896640/d8Pzi3yp4jJQ2wsgEWZsf5/gameplay-bg-Q6PAZ323FJ2BdECb9c6oRv.webp";
      (render as any)._bgImg = img;
    }

    // ── Lane backgrounds ───────────────────────────────────
    for (let i = 0; i < LANE_COUNT; i++) {
      const lx = LANE_MARGIN + i * LANE_W;

      // Lane flash effect
      const flash = laneFlashes.find(f => f.lane === i);
      if (flash) {
        const age = now - flash.createdAt;
        const alpha = Math.max(0, flash.intensity * (1 - age / 120));
        ctx.fillStyle = LANE_COLORS[i].replace(")", `, ${alpha})`).replace("rgb", "rgba");
        ctx.fillRect(lx, 0, LANE_W, H);
      }

      // Lane subtle gradient
      const laneGrad = ctx.createLinearGradient(lx, 0, lx + LANE_W, 0);
      laneGrad.addColorStop(0, "rgba(255,255,255,0.01)");
      laneGrad.addColorStop(0.5, "rgba(255,255,255,0.025)");
      laneGrad.addColorStop(1, "rgba(255,255,255,0.01)");
      ctx.fillStyle = laneGrad;
      ctx.fillRect(lx, 0, LANE_W, H);

      // Lane separator lines
      if (i > 0) {
        ctx.strokeStyle = "rgba(100, 120, 180, 0.2)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, H);
        ctx.stroke();
      }

      // Lane glow at bottom (near judge line)
      const bottomGrad = ctx.createLinearGradient(0, JUDGE_LINE_Y - 40, 0, H);
      bottomGrad.addColorStop(0, "transparent");
      bottomGrad.addColorStop(1, LANE_COLORS[i] + "22");
      ctx.fillStyle = bottomGrad;
      ctx.fillRect(lx, JUDGE_LINE_Y - 40, LANE_W, H - JUDGE_LINE_Y + 40);
    }

    // ── Outer lane borders ─────────────────────────────────
    ctx.strokeStyle = "rgba(100, 120, 200, 0.3)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(LANE_MARGIN, 0);
    ctx.lineTo(LANE_MARGIN, H);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(LANE_MARGIN + TOTAL_LANE_W, 0);
    ctx.lineTo(LANE_MARGIN + TOTAL_LANE_W, H);
    ctx.stroke();

    // ── Beat grid lines (subtle) ───────────────────────────
    const pixelsPerMs = settings.noteSpeed * 0.8;
    const beatInterval = 500; // approximate, could be song-specific
    for (let t = 0; t < 5000; t += beatInterval) {
      const gridY = JUDGE_LINE_Y - t * pixelsPerMs;
      if (gridY < 0 || gridY > H) continue;
      ctx.strokeStyle = "rgba(100, 120, 200, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(LANE_MARGIN, gridY);
      ctx.lineTo(LANE_MARGIN + TOTAL_LANE_W, gridY);
      ctx.stroke();
    }

    // ── Notes ──────────────────────────────────────────────
    for (const note of notes) {
      if (note.state === "hit" || note.state === "miss") continue;

      const laneIdx = note.lane;
      const lx = LANE_MARGIN + laneIdx * LANE_W;
      const noteY = getNoteY(note.time, currentTime, settings.noteSpeed, H, JUDGE_LINE_Y);
      const color = LANE_COLORS[laneIdx];
      const glowColor = LANE_GLOW_COLORS[laneIdx];

      if (note.type === "hold" && note.duration) {
        // Hold note body
        const holdEndY = getNoteY(note.time + note.duration, currentTime, settings.noteSpeed, H, JUDGE_LINE_Y);
        const holdTop = Math.min(noteY, holdEndY);
        const holdBottom = Math.max(noteY, holdEndY);
        const holdH = holdBottom - holdTop;

        if (holdH > 0) {
          // Hold body gradient
          const holdGrad = ctx.createLinearGradient(0, holdTop, 0, holdBottom);
          holdGrad.addColorStop(0, color + "aa");
          holdGrad.addColorStop(0.5, color + "66");
          holdGrad.addColorStop(1, color + "aa");

          const holdX = lx + LANE_W * 0.25;
          const holdW = LANE_W * 0.5;
          ctx.fillStyle = holdGrad;
          ctx.beginPath();
          ctx.roundRect(holdX, holdTop, holdW, holdH, 4);
          ctx.fill();

          // Hold body glow
          ctx.shadowColor = color;
          ctx.shadowBlur = 8;
          ctx.strokeStyle = color + "88";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      }

      // Note body (skip if below screen or above screen)
      if (noteY < -NOTE_H * 2 || noteY > H + NOTE_H) continue;

      const nx = lx + LANE_W * 0.08;
      const nw = LANE_W * 0.84;

      // Note glow shadow
      ctx.shadowColor = color;
      ctx.shadowBlur = 16;

      // Note gradient fill
      const noteGrad = ctx.createLinearGradient(nx, noteY - NOTE_H / 2, nx, noteY + NOTE_H / 2);
      noteGrad.addColorStop(0, "#ffffff");
      noteGrad.addColorStop(0.3, color);
      noteGrad.addColorStop(1, color + "cc");

      ctx.fillStyle = noteGrad;
      ctx.beginPath();
      ctx.roundRect(nx, noteY - NOTE_H / 2, nw, NOTE_H, NOTE_RADIUS);
      ctx.fill();

      // Note border
      ctx.strokeStyle = "#ffffff88";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Inner highlight
      ctx.shadowBlur = 0;
      const highlightGrad = ctx.createLinearGradient(nx, noteY - NOTE_H / 2, nx, noteY);
      highlightGrad.addColorStop(0, "rgba(255,255,255,0.5)");
      highlightGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = highlightGrad;
      ctx.beginPath();
      ctx.roundRect(nx + 2, noteY - NOTE_H / 2 + 2, nw - 4, NOTE_H / 2 - 2, NOTE_RADIUS);
      ctx.fill();

      ctx.shadowBlur = 0;
    }

    // ── Judge Line ─────────────────────────────────────────
    // Main judge line glow
    ctx.shadowColor = "#00e5ff";
    ctx.shadowBlur = 20;
    const judgeGrad = ctx.createLinearGradient(LANE_MARGIN, 0, LANE_MARGIN + TOTAL_LANE_W, 0);
    judgeGrad.addColorStop(0, "#ff2d78");
    judgeGrad.addColorStop(0.33, "#00e5ff");
    judgeGrad.addColorStop(0.66, "#a855f7");
    judgeGrad.addColorStop(1, "#0066ff");
    ctx.strokeStyle = judgeGrad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(LANE_MARGIN, JUDGE_LINE_Y);
    ctx.lineTo(LANE_MARGIN + TOTAL_LANE_W, JUDGE_LINE_Y);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Judge line secondary glow
    ctx.strokeStyle = "rgba(255,255,255,0.15)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(LANE_MARGIN, JUDGE_LINE_Y + 2);
    ctx.lineTo(LANE_MARGIN + TOTAL_LANE_W, JUDGE_LINE_Y + 2);
    ctx.stroke();

    // ── Key buttons (at judge line) ────────────────────────
    for (let i = 0; i < LANE_COUNT; i++) {
      const lx = LANE_MARGIN + i * LANE_W;
      const btnX = lx + LANE_W * 0.08;
      const btnW = LANE_W * 0.84;
      const btnH = NOTE_H * 1.4;
      const btnY = JUDGE_LINE_Y + 4;
      const color = LANE_COLORS[i];

      // Check if lane is being pressed (flash active)
      const flash = laneFlashes.find(f => f.lane === i);
      const isPressed = flash && (now - flash.createdAt) < 150;

      ctx.shadowColor = color;
      ctx.shadowBlur = isPressed ? 20 : 8;

      const btnGrad = ctx.createLinearGradient(0, btnY, 0, btnY + btnH);
      btnGrad.addColorStop(0, isPressed ? color + "cc" : color + "44");
      btnGrad.addColorStop(1, isPressed ? color + "88" : color + "11");
      ctx.fillStyle = btnGrad;
      ctx.beginPath();
      ctx.roundRect(btnX, btnY, btnW, btnH, [0, 0, NOTE_RADIUS, NOTE_RADIUS]);
      ctx.fill();

      ctx.strokeStyle = isPressed ? color : color + "66";
      ctx.lineWidth = isPressed ? 2 : 1;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // ── Hit Effects & Particles ────────────────────────────
    for (const effect of hitEffects) {
      const age = now - effect.createdAt;
      const maxAge = 500;
      if (age > maxAge) continue;

      const alpha = 1 - age / maxAge;
      const jColor = JUDGMENT_COLORS[effect.judgment];

      // Judgment text
      const textY = JUDGE_LINE_Y - 60 - age * 0.15;
      ctx.globalAlpha = alpha;
      ctx.font = `bold ${Math.round(H * 0.04)}px 'Orbitron', monospace`;
      ctx.textAlign = "center";
      ctx.shadowColor = jColor;
      ctx.shadowBlur = 15;
      ctx.fillStyle = jColor;
      ctx.fillText(effect.judgment, effect.x, textY);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      // Particles
      for (const p of effect.particles) {
        const pAge = age;
        const pAlpha = Math.max(0, (1 - pAge / (p.maxLife * 1000)) * alpha);
        if (pAlpha <= 0) continue;

        const px = p.x + p.vx * pAge * 0.05;
        const py = p.y + p.vy * pAge * 0.05;

        ctx.globalAlpha = pAlpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(px, py, p.size * (1 - pAge / (p.maxLife * 1000) * 0.5), 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
    }

    // ── Combo display (large, center) ─────────────────────
    if (combo > 1) {
      const comboAlpha = Math.min(1, combo / 10);
      ctx.globalAlpha = comboAlpha;
      ctx.font = `bold ${Math.round(H * 0.055)}px 'Orbitron', monospace`;
      ctx.textAlign = "center";
      ctx.shadowColor = combo >= 100 ? "#ffd700" : "#00e5ff";
      ctx.shadowBlur = 20;
      ctx.fillStyle = combo >= 100 ? "#ffd700" : "#ffffff";
      ctx.fillText(combo.toString(), W / 2, JUDGE_LINE_Y - 100);
      ctx.font = `${Math.round(H * 0.018)}px 'Orbitron', monospace`;
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.shadowBlur = 0;
      ctx.fillText("COMBO", W / 2, JUDGE_LINE_Y - 80);
      ctx.globalAlpha = 1;
    }

    // ── FPS counter ────────────────────────────────────────
    if (settings.showFPS) {
      ctx.font = "12px monospace";
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.fillText(`${fpsRef.current} FPS`, W - 8, 20);
    }

    lastRenderTime.current = now;
    animFrameRef.current = requestAnimationFrame(render);
  }, [notes, hitEffects, laneFlashes, currentTime, settings, combo]);

  useEffect(() => {
    animFrameRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [render]);

  // Handle canvas resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };

    resize();
    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);
    onCanvasReady?.(canvas);

    return () => observer.disconnect();
  }, [onCanvasReady]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ touchAction: "none" }}
    />
  );
}
