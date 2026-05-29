// ============================================================
// BEAT EDGE - Gameplay Hook
// Main game state management, input handling, game loop
// ============================================================
import { useState, useEffect, useRef, useCallback } from "react";
import type {
  Note,
  HitEffect,
  LaneFlash,
  GameScore,
  GameSettings,
  SongData,
  Lane,
  JudgmentType,
} from "@/lib/gameTypes";
import { LANE_COLORS, JUDGMENT_COLORS } from "@/lib/gameTypes";
import {
  createInitialScore,
  judgeNote,
  applyJudgment,
  getVisibleNotes,
  checkAutoMiss,
} from "@/lib/gameEngine";
import { audioEngine } from "@/lib/audioEngine";
import { nanoid } from "nanoid";

export interface GameplayState {
  notes: Note[];
  visibleNotes: Note[];
  hitEffects: HitEffect[];
  laneFlashes: LaneFlash[];
  score: GameScore;
  currentTime: number;
  isPlaying: boolean;
  isPaused: boolean;
  isFinished: boolean;
  lastJudgment: JudgmentType | null;
}

export function useGameplay(song: SongData | null, settings: GameSettings) {
  const [state, setState] = useState<GameplayState>({
    notes: [],
    visibleNotes: [],
    hitEffects: [],
    laneFlashes: [],
    score: createInitialScore(),
    currentTime: 0,
    isPlaying: false,
    isPaused: false,
    isFinished: false,
    lastJudgment: null,
  });

  const notesRef = useRef<Note[]>([]);
  const scoreRef = useRef<GameScore>(createInitialScore());
  const hitEffectsRef = useRef<HitEffect[]>([]);
  const laneFlashesRef = useRef<LaneFlash[]>([]);
  const isPlayingRef = useRef(false);
  const isPausedRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gameLoopRef = useRef<number>(0);
  const songRef = useRef<SongData | null>(null);
  const settingsRef = useRef<GameSettings>(settings);
  const lastJudgmentRef = useRef<JudgmentType | null>(null);

  // Keep refs in sync
  useEffect(() => { settingsRef.current = settings; }, [settings]);
  useEffect(() => { songRef.current = song; }, [song]);

  const createHitEffect = useCallback((lane: Lane, judgment: JudgmentType, canvasW: number, canvasH: number) => {
    const LANE_MARGIN = canvasW * 0.05;
    const TOTAL_LANE_W = canvasW - LANE_MARGIN * 2;
    const LANE_W = TOTAL_LANE_W / 4;
    const JUDGE_LINE_Y = canvasH * 0.82;
    const x = LANE_MARGIN + lane * LANE_W + LANE_W / 2;
    const y = JUDGE_LINE_Y;

    const particles = Array.from({ length: judgment === "PERFECT" ? 16 : judgment === "GREAT" ? 12 : 8 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 3;
      return {
        id: nanoid(),
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        life: 1,
        maxLife: 0.3 + Math.random() * 0.4,
        color: judgment === "PERFECT" ? "#ffd700" : LANE_COLORS[lane],
        size: 2 + Math.random() * 4,
      };
    });

    return {
      id: nanoid(),
      lane,
      judgment,
      x,
      y,
      createdAt: performance.now(),
      particles,
    } as HitEffect;
  }, []);

  const handleLaneInput = useCallback((lane: Lane, pressed: boolean) => {
    if (!isPlayingRef.current || isPausedRef.current) return;

    const canvas = canvasRef.current;
    const cW = canvas?.width ?? 400;
    const cH = canvas?.height ?? 700;

    // Add lane flash
    const flash: LaneFlash = {
      lane,
      intensity: pressed ? 1 : 0,
      createdAt: performance.now(),
    };
    laneFlashesRef.current = [
      ...laneFlashesRef.current.filter(f => f.lane !== lane),
      ...(pressed ? [flash] : []),
    ];

    if (!pressed) return;

    // Find the closest active note in this lane
    const currentTime = audioEngine.getCurrentTime();
    const activeNotes = notesRef.current.filter(
      n => n.lane === lane && (n.state === "active" || n.state === undefined)
    );

    if (activeNotes.length === 0) return;

    // Sort by proximity to current time
    const sorted = activeNotes.sort((a, b) =>
      Math.abs(a.time - currentTime) - Math.abs(b.time - currentTime)
    );

    const closest = sorted[0];
    const judgment = judgeNote(closest, currentTime);

    if (judgment) {
      // Mark note as hit
      notesRef.current = notesRef.current.map(n =>
        n.id === closest.id ? { ...n, state: "hit" as const } : n
      );

      // Apply score
      const totalNotes = songRef.current?.notes.length ?? 1;
      scoreRef.current = applyJudgment(scoreRef.current, judgment, totalNotes);
      lastJudgmentRef.current = judgment;

      // Create hit effect
      const effect = createHitEffect(lane, judgment, cW, cH);
      hitEffectsRef.current = [...hitEffectsRef.current, effect];

      // Play sound
      audioEngine.playHitSound(
        judgment === "PERFECT" ? "perfect" :
        judgment === "GREAT" ? "great" :
        judgment === "GOOD" ? "good" :
        judgment === "BAD" ? "bad" : "miss"
      );
    }
  }, [createHitEffect]);

  const startGame = useCallback(() => {
    if (!song) return;
    audioEngine.init();
    audioEngine.resume();

    // Reset notes state - initialize all notes as 'active'
    const freshNotes = song.notes.map(n => ({ ...n, state: "active" as const }));
    notesRef.current = freshNotes;
    scoreRef.current = createInitialScore();
    hitEffectsRef.current = [];
    laneFlashesRef.current = [];
    isPlayingRef.current = true;
    isPausedRef.current = false;
    lastJudgmentRef.current = null;

    // Start timer at 0; notes have LEAD_IN_MS baked in
    audioEngine.startTimer(0);

    setState(prev => ({
      ...prev,
      notes: freshNotes,
      visibleNotes: [],
      hitEffects: [],
      laneFlashes: [],
      score: createInitialScore(),
      currentTime: 0,
      isPlaying: true,
      isPaused: false,
      isFinished: false,
      lastJudgment: null,
    }));
  }, [song]);

  const pauseGame = useCallback(() => {
    if (!isPlayingRef.current) return;
    isPausedRef.current = true;
    audioEngine.pauseTimer();
    setState(prev => ({ ...prev, isPaused: true }));
  }, []);

  const resumeGame = useCallback(() => {
    if (!isPausedRef.current) return;
    isPausedRef.current = false;
    audioEngine.resumeTimer();
    setState(prev => ({ ...prev, isPaused: false }));
  }, []);

  const stopGame = useCallback(() => {
    isPlayingRef.current = false;
    isPausedRef.current = false;
    audioEngine.stopTimer();
    cancelAnimationFrame(gameLoopRef.current);
    setState(prev => ({
      ...prev,
      isPlaying: false,
      isPaused: false,
      isFinished: false,
    }));
  }, []);

  // Game loop
  useEffect(() => {
    if (!state.isPlaying) return;

    const loop = () => {
      if (!isPlayingRef.current) return;
      if (isPausedRef.current) {
        gameLoopRef.current = requestAnimationFrame(loop);
        return;
      }

      const currentTime = audioEngine.getCurrentTime();
      const s = settingsRef.current;
      const song = songRef.current;

      // Check for auto-miss
      const missedNotes = checkAutoMiss(notesRef.current, currentTime);
      if (missedNotes.length > 0) {
        missedNotes.forEach(note => {
          notesRef.current = notesRef.current.map(n =>
            n.id === note.id ? { ...n, state: "miss" as const } : n
          );
          scoreRef.current = applyJudgment(scoreRef.current, "MISS", song?.notes.length ?? 1);
          lastJudgmentRef.current = "MISS";
        });
      }

      // Get visible notes (approximate canvas size)
      const cH = canvasRef.current?.height ?? 700;
      const judgeLineY = cH * 0.82;
      const visibleNotes = getVisibleNotes(notesRef.current, currentTime, s.noteSpeed, cH, judgeLineY);

      // Clean up old hit effects
      const now = performance.now();
      hitEffectsRef.current = hitEffectsRef.current.filter(e => now - e.createdAt < 600);
      laneFlashesRef.current = laneFlashesRef.current.filter(f => now - f.createdAt < 200);

      // Check if song is finished
      const totalNotes = notesRef.current.length;
      const allHit = totalNotes > 0 && notesRef.current.every(n => n.state === "hit" || n.state === "miss");
      // duration + LEAD_IN_MS (3000) + 3s buffer
      const pastEnd = song && currentTime > (song.duration + 3000 + 3000);
      const isFinished = allHit || !!pastEnd;

      setState({
        notes: notesRef.current,
        visibleNotes,
        hitEffects: [...hitEffectsRef.current],
        laneFlashes: [...laneFlashesRef.current],
        score: { ...scoreRef.current },
        currentTime,
        isPlaying: !isFinished,
        isPaused: false,
        isFinished,
        lastJudgment: lastJudgmentRef.current,
      });

      if (isFinished) {
        isPlayingRef.current = false;
        audioEngine.stopTimer();
        return;
      }

      gameLoopRef.current = requestAnimationFrame(loop);
    };

    gameLoopRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(gameLoopRef.current);
  }, [state.isPlaying]);

  const setCanvasRef = useCallback((canvas: HTMLCanvasElement) => {
    canvasRef.current = canvas;
  }, []);

  return {
    state,
    handleLaneInput,
    startGame,
    pauseGame,
    resumeGame,
    stopGame,
    setCanvasRef,
  };
}
