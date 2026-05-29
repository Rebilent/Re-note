// ============================================================
// BEAT EDGE - Chart Data (Beatmap definitions)
// ============================================================
import type { SongData, Note } from "./gameTypes";

let noteIdCounter = 0;
function makeNote(lane: 0|1|2|3, time: number, type: "tap"|"hold" = "tap", duration?: number): Note {
  return { id: `n${noteIdCounter++}`, lane, time, type, duration };
}

// Lead-in offset: notes start 3 seconds after song timer begins
const LEAD_IN_MS = 3000;

// Generate a pattern of notes from a simple pattern string
// Pattern: array of [lane, time_offset] tuples
function generateNotes(
  bpm: number,
  patterns: Array<{ beat: number; lane: 0|1|2|3; type?: "tap"|"hold"; holdBeats?: number }>
): Note[] {
  const beatMs = (60 / bpm) * 1000;
  return patterns.map(p => makeNote(
    p.lane,
    Math.round(p.beat * beatMs) + LEAD_IN_MS,
    p.type ?? "tap",
    p.holdBeats ? Math.round(p.holdBeats * beatMs) : undefined
  ));
}

// ── SONG 1: Neon Cascade (Easy, Electronic) ──────────────────
function buildNeonCascade(): Note[] {
  const bpm = 128;
  const b = (60 / bpm) * 1000;
  const notes: Note[] = [];
  // 32 bars of 4/4 = 128 beats, ~60 seconds
  for (let bar = 0; bar < 32; bar++) {
    const base = bar * 4 * b + LEAD_IN_MS;
    // Simple 4-on-the-floor + melody pattern
    if (bar % 2 === 0) {
      notes.push(makeNote(0, base));
      notes.push(makeNote(1, base + b));
      notes.push(makeNote(2, base + 2 * b));
      notes.push(makeNote(3, base + 3 * b));
    } else {
      notes.push(makeNote(1, base));
      notes.push(makeNote(0, base + 0.5 * b));
      notes.push(makeNote(2, base + b));
      notes.push(makeNote(3, base + 1.5 * b));
      notes.push(makeNote(1, base + 2 * b));
      notes.push(makeNote(0, base + 2.5 * b));
      notes.push(makeNote(2, base + 3 * b));
    }
    // Add hold notes every 4 bars
    if (bar % 4 === 3) {
      notes.push(makeNote(0, base, "hold", 2 * b));
      notes.push(makeNote(3, base + 2 * b, "hold", 2 * b));
    }
  }
  return notes.sort((a, b2) => a.time - b2.time);
}

// ── SONG 2: Cyber Pulse (Normal, Techno) ─────────────────────
function buildCyberPulse(): Note[] {
  const bpm = 150;
  const b = (60 / bpm) * 1000;
  const notes: Note[] = [];
  for (let bar = 0; bar < 40; bar++) {
    const base = bar * 4 * b + LEAD_IN_MS;
    // More complex pattern with 16th notes
    const pattern = bar % 4;
    if (pattern === 0) {
      [0,1,2,3].forEach((lane, i) => notes.push(makeNote(lane as 0|1|2|3, base + i * b)));
    } else if (pattern === 1) {
      [0,2,1,3,0,2].forEach((lane, i) => notes.push(makeNote(lane as 0|1|2|3, base + i * 0.5 * b)));
    } else if (pattern === 2) {
      [1,0,3,2,1,0,3].forEach((lane, i) => notes.push(makeNote(lane as 0|1|2|3, base + i * 0.5 * b)));
    } else {
      [0,1,2,3,2,1,0,1].forEach((lane, i) => notes.push(makeNote(lane as 0|1|2|3, base + i * 0.5 * b)));
      if (bar % 8 === 7) {
        notes.push(makeNote(0, base, "hold", 2 * b));
        notes.push(makeNote(3, base + 2 * b, "hold", 2 * b));
      }
    }
  }
  return notes.sort((a, b2) => a.time - b2.time);
}

// ── SONG 3: Glitch Storm (Hard, Hardcore) ────────────────────
function buildGlitchStorm(): Note[] {
  const bpm = 180;
  const b = (60 / bpm) * 1000;
  const notes: Note[] = [];
  for (let bar = 0; bar < 48; bar++) {
    const base = bar * 4 * b + LEAD_IN_MS;
    const pattern = bar % 8;
    const laneSeqs: Array<Array<0|1|2|3>> = [
      [0,1,2,3,0,1,2,3],
      [3,2,1,0,3,2,1,0],
      [0,2,1,3,0,2,1,3],
      [1,3,0,2,1,3,0,2],
      [0,1,3,2,0,1,3,2],
      [2,0,3,1,2,0,3,1],
      [0,1,2,3,2,1,0,1,2,3],
      [3,2,1,0,1,2,3,2,1,0],
    ];
    const seq = laneSeqs[pattern];
    seq.forEach((lane, i) => notes.push(makeNote(lane, base + i * (4 * b / seq.length))));
    // Dense hold notes
    if (bar % 4 === 3) {
      notes.push(makeNote(bar % 2 === 0 ? 0 : 1, base, "hold", b));
      notes.push(makeNote(bar % 2 === 0 ? 3 : 2, base + 2 * b, "hold", b));
    }
  }
  return notes.sort((a, b2) => a.time - b2.time);
}

// ── SONG 4: Phantom Circuit (Expert, Speedcore) ──────────────
function buildPhantomCircuit(): Note[] {
  const bpm = 220;
  const b = (60 / bpm) * 1000;
  const notes: Note[] = [];
  for (let bar = 0; bar < 56; bar++) {
    const base = bar * 4 * b + LEAD_IN_MS;
    // Very dense 16th note patterns
    for (let i = 0; i < 16; i++) {
      const lane = ((bar * 3 + i * 7) % 4) as 0|1|2|3;
      const lane2 = ((bar * 5 + i * 3 + 2) % 4) as 0|1|2|3;
      notes.push(makeNote(lane, base + i * 0.25 * b));
      if (i % 3 === 0 && lane !== lane2) {
        notes.push(makeNote(lane2, base + i * 0.25 * b));
      }
    }
    if (bar % 4 === 3) {
      notes.push(makeNote(0, base, "hold", 2 * b));
      notes.push(makeNote(3, base, "hold", 2 * b));
    }
  }
  return notes.sort((a, b2) => a.time - b2.time);
}

export const SONGS: SongData[] = [
  {
    id: "neon-cascade",
    title: "Neon Cascade",
    artist: "SYNTHWAVE_SAMURAI",
    bpm: 128,
    difficulty: "EASY",
    difficultyLevel: 3,
    duration: 90000,
    notes: buildNeonCascade(),
    genre: "Electronic",
    coverColor: "linear-gradient(135deg, #0066ff 0%, #00e5ff 50%, #a855f7 100%)",
  },
  {
    id: "cyber-pulse",
    title: "Cyber Pulse",
    artist: "DJ_NOVA",
    bpm: 150,
    difficulty: "NORMAL",
    difficultyLevel: 6,
    duration: 100000,
    notes: buildCyberPulse(),
    genre: "Techno",
    coverColor: "linear-gradient(135deg, #ff2d78 0%, #a855f7 50%, #0066ff 100%)",
  },
  {
    id: "glitch-storm",
    title: "Glitch Storm",
    artist: "CIRCUIT_BREAKER",
    bpm: 180,
    difficulty: "HARD",
    difficultyLevel: 9,
    duration: 106000,
    notes: buildGlitchStorm(),
    genre: "Hardcore",
    coverColor: "linear-gradient(135deg, #00e5ff 0%, #ff2d78 50%, #ffd700 100%)",
  },
  {
    id: "phantom-circuit",
    title: "Phantom Circuit",
    artist: "GHOST_PROTOCOL",
    bpm: 220,
    difficulty: "EXPERT",
    difficultyLevel: 13,
    duration: 122000,
    notes: buildPhantomCircuit(),
    genre: "Speedcore",
    coverColor: "linear-gradient(135deg, #ffd700 0%, #ff2d78 50%, #0a0a0f 100%)",
  },
];
