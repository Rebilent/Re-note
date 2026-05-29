// ============================================================
// BEAT EDGE - Game Engine Core
// Handles: timing, note judgment, score calculation, game loop
// ============================================================
import {
  type Note,
  type JudgmentResult,
  type JudgmentType,
  type GameScore,
  type GameSettings,
  type Lane,
  JUDGMENT_WINDOWS,
  JUDGMENT_SCORES,
} from "./gameTypes";

export interface EngineState {
  songTime: number;       // Current song time in ms
  notes: Note[];
  activeNotes: Note[];    // Notes currently on screen
  score: GameScore;
  isPlaying: boolean;
  isPaused: boolean;
  isFinished: boolean;
  holdingLanes: Set<Lane>;
}

export function createInitialScore(): GameScore {
  return {
    score: 0,
    combo: 0,
    maxCombo: 0,
    perfect: 0,
    great: 0,
    good: 0,
    bad: 0,
    miss: 0,
    accuracy: 100,
  };
}

export function judgeNote(
  note: Note,
  currentTime: number
): JudgmentType | null {
  const diff = Math.abs(currentTime - note.time);
  if (diff <= JUDGMENT_WINDOWS.PERFECT) return "PERFECT";
  if (diff <= JUDGMENT_WINDOWS.GREAT) return "GREAT";
  if (diff <= JUDGMENT_WINDOWS.GOOD) return "GOOD";
  if (diff <= JUDGMENT_WINDOWS.BAD) return "BAD";
  if (diff <= JUDGMENT_WINDOWS.MISS) return "MISS";
  return null;
}

export function applyJudgment(
  score: GameScore,
  judgment: JudgmentType,
  totalNotes: number
): GameScore {
  const newScore = { ...score };
  const basePoints = JUDGMENT_SCORES[judgment];

  if (judgment !== "MISS" && judgment !== "BAD") {
    newScore.combo += 1;
    if (newScore.combo > newScore.maxCombo) {
      newScore.maxCombo = newScore.combo;
    }
  } else {
    newScore.combo = 0;
  }

  // Combo multiplier
  const comboMultiplier = Math.min(1 + Math.floor(newScore.combo / 25) * 0.1, 2.0);
  newScore.score += Math.round(basePoints * comboMultiplier);

  // Update judgment counts
  switch (judgment) {
    case "PERFECT": newScore.perfect += 1; break;
    case "GREAT":   newScore.great += 1;   break;
    case "GOOD":    newScore.good += 1;    break;
    case "BAD":     newScore.bad += 1;     break;
    case "MISS":    newScore.miss += 1;    break;
  }

  // Recalculate accuracy
  const totalJudged = newScore.perfect + newScore.great + newScore.good + newScore.bad + newScore.miss;
  if (totalJudged > 0) {
    const weightedSum =
      newScore.perfect * 100 +
      newScore.great * 70 +
      newScore.good * 40 +
      newScore.bad * 10 +
      newScore.miss * 0;
    newScore.accuracy = Math.round((weightedSum / (totalJudged * 100)) * 10000) / 100;
  }

  return newScore;
}

// Calculate note Y position based on time difference and speed
export function getNoteY(
  noteTime: number,
  currentTime: number,
  noteSpeed: number,
  canvasHeight: number,
  judgeLineY: number
): number {
  const pixelsPerMs = (noteSpeed * 0.8); // pixels per ms
  const timeDiff = noteTime - currentTime;
  return judgeLineY - timeDiff * pixelsPerMs;
}

// Get notes that should be visible on screen
export function getVisibleNotes(
  notes: Note[],
  currentTime: number,
  noteSpeed: number,
  canvasHeight: number,
  judgeLineY: number
): Note[] {
  // lookAheadMs: how many ms ahead to show notes
  // pixelsPerMs = noteSpeed * 0.8, so ms to travel canvasHeight = canvasHeight / (noteSpeed * 0.8)
  // Add 500ms buffer for notes just entering the screen
  const pixelsPerMs = noteSpeed * 0.8;
  const lookAheadMs = judgeLineY / pixelsPerMs + 500;
  const lookBehindMs = 500;

  return notes.filter(note => {
    if (note.state === "hit" || note.state === "miss") return false;
    const timeDiff = note.time - currentTime;
    return timeDiff >= -lookBehindMs && timeDiff <= lookAheadMs;
  });
}

// Check for auto-miss (note passed without being hit)
export function checkAutoMiss(
  notes: Note[],
  currentTime: number
): Note[] {
  return notes.filter(note => {
    if (note.state === "active" || note.state === undefined) {
      return currentTime - note.time > JUDGMENT_WINDOWS.MISS;
    }
    return false;
  });
}

// Calculate grade from accuracy
export function getGrade(accuracy: number): string {
  if (accuracy >= 99) return "S+";
  if (accuracy >= 95) return "S";
  if (accuracy >= 90) return "A";
  if (accuracy >= 80) return "B";
  if (accuracy >= 70) return "C";
  if (accuracy >= 60) return "D";
  return "F";
}

export function formatScore(score: number): string {
  return score.toString().padStart(8, "0");
}

export function formatAccuracy(accuracy: number): string {
  return accuracy.toFixed(2) + "%";
}
