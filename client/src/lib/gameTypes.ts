// ============================================================
// BEAT EDGE - Cyberpunk Neon Rhythm Game
// Game Types & Core Data Structures
// Design: Cyberpunk/Neon aesthetic - dark bg, cyan/magenta/blue neon
// ============================================================

export type Lane = 0 | 1 | 2 | 3;

export type NoteType = "tap" | "hold";

export interface Note {
  id: string;
  lane: Lane;
  time: number;       // ms from song start when note should be hit
  type: NoteType;
  duration?: number;  // ms for hold notes
  // Runtime state
  y?: number;
  holdProgress?: number;
  state?: NoteState;
}

export type NoteState = "active" | "hit" | "miss" | "holding";

export type JudgmentType = "PERFECT" | "GREAT" | "GOOD" | "BAD" | "MISS";

export interface JudgmentResult {
  type: JudgmentType;
  timeDiff: number; // ms deviation from perfect
  lane: Lane;
  noteId: string;
}

export interface HitEffect {
  id: string;
  lane: Lane;
  judgment: JudgmentType;
  x: number;
  y: number;
  createdAt: number;
  particles: Particle[];
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface LaneFlash {
  lane: Lane;
  intensity: number; // 0-1
  createdAt: number;
}

export interface GameScore {
  score: number;
  combo: number;
  maxCombo: number;
  perfect: number;
  great: number;
  good: number;
  bad: number;
  miss: number;
  accuracy: number; // 0-100
}

export type GamePhase = "title" | "songSelect" | "playing" | "result" | "settings";

export interface SongData {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  difficulty: "EASY" | "NORMAL" | "HARD" | "EXPERT";
  difficultyLevel: number; // 1-15
  duration: number; // ms
  notes: Note[];
  previewStart?: number; // ms
  genre: string;
  coverColor: string; // CSS gradient for cover art
}

export interface GameSettings {
  noteSpeed: number;      // 1-10 (multiplier)
  noteSize: number;       // 0.5-2.0
  offset: number;         // ms audio offset
  volume: number;         // 0-1
  sfxVolume: number;      // 0-1
  keyBindings: {
    lane0: string;
    lane1: string;
    lane2: string;
    lane3: string;
  };
  showFPS: boolean;
  backgroundDim: number;  // 0-1
}

export const DEFAULT_SETTINGS: GameSettings = {
  noteSpeed: 5,
  noteSize: 1.0,
  offset: 0,
  volume: 0.8,
  sfxVolume: 0.9,
  keyBindings: {
    lane0: "d",
    lane1: "f",
    lane2: "j",
    lane3: "k",
  },
  showFPS: false,
  backgroundDim: 0.5,
};

// Judgment windows in milliseconds
export const JUDGMENT_WINDOWS: Record<JudgmentType, number> = {
  PERFECT: 50,
  GREAT: 100,
  GOOD: 150,
  BAD: 200,
  MISS: 500,
};

export const JUDGMENT_SCORES: Record<JudgmentType, number> = {
  PERFECT: 1000,
  GREAT: 700,
  GOOD: 400,
  BAD: 100,
  MISS: 0,
};

export const LANE_COLORS = [
  "#ff2d78", // Lane 0: Neon Pink/Magenta
  "#00e5ff", // Lane 1: Cyan
  "#a855f7", // Lane 2: Purple
  "#0066ff", // Lane 3: Electric Blue
];

export const LANE_GLOW_COLORS = [
  "rgba(255, 45, 120, 0.8)",
  "rgba(0, 229, 255, 0.8)",
  "rgba(168, 85, 247, 0.8)",
  "rgba(0, 102, 255, 0.8)",
];

export const JUDGMENT_COLORS: Record<JudgmentType, string> = {
  PERFECT: "#ffd700",
  GREAT: "#00e5ff",
  GOOD: "#a3e635",
  BAD: "#f97316",
  MISS: "#ef4444",
};
