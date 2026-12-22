/**
 * Background music score: a light swing loop in F major, AABA form, 32 bars.
 * The harmony is the stock café-jazz turnaround (I–VI7–ii–V, with a borrowed
 * iv in the bridge); the melody is original to this game.
 *
 * Time unit is the eighth note ("step", 8 per bar). Swing is applied only when
 * steps are turned into seconds, so the score stays on a straight grid.
 */

export type ScoreEvent =
  | { kind: "melody" | "bass"; step: number; length: number; midi: number }
  | { kind: "comp"; step: number; length: number; midis: number[] }
  | { kind: "shaker" | "click"; step: number; velocity: number };

const BPM = 108;
/** Where the off-beat eighth falls inside the beat (0.5 = straight, 0.67 = triplet swing). */
const SWING = 0.62;
const STEPS_PER_BAR = 8;

export const SECONDS_PER_BEAT = 60 / BPM;

const NOTE_OFFSETS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "F#5" → 78, "Bb4" → 70. */
export function midi(note: string): number {
  const match = /^([A-G])(#|b)?(-?\d)$/.exec(note);
  if (!match) throw new Error(`bad note: ${note}`);
  const [, letter, accidental, octave] = match;
  const shift = accidental === "#" ? 1 : accidental === "b" ? -1 : 0;
  return 12 * (Number(octave) + 1) + NOTE_OFFSETS[letter] + shift;
}

// Rootless voicings around middle C, so the bass owns the root and the melody sits above.
const CHORDS: Record<string, { bass: string; voicing: string[] }> = {
  Fmaj7: { bass: "F2", voicing: ["A3", "C4", "E4", "G4"] },
  F6: { bass: "F2", voicing: ["A3", "C4", "D4", "G4"] },
  D7: { bass: "D2", voicing: ["F#3", "C4", "E4", "A4"] },
  Gm7: { bass: "G2", voicing: ["Bb3", "D4", "F4", "A4"] },
  C7: { bass: "C2", voicing: ["Bb3", "D4", "E4", "A4"] },
  Am7: { bass: "A2", voicing: ["G3", "C4", "E4", "G4"] },
  Dm7: { bass: "D2", voicing: ["F3", "A3", "C4", "E4"] },
  Cm7: { bass: "C2", voicing: ["G3", "Bb3", "D4", "Eb4"] },
  F7: { bass: "F2", voicing: ["A3", "D4", "Eb4", "G4"] },
  Bbmaj7: { bass: "Bb2", voicing: ["A3", "C4", "D4", "F4"] },
  Bbm6: { bass: "Bb2", voicing: ["F3", "G3", "C4", "Db4"] },
  Eb7: { bass: "Eb2", voicing: ["G3", "Bb3", "Db4", "F4"] },
};

/** One bar = one chord, or two chords of two beats each. */
type ChordBar = string[];

const A_CHORDS: ChordBar[] = [
  ["Fmaj7"], ["D7"], ["Gm7"], ["C7"],
  ["Am7", "D7"], ["Gm7", "C7"], ["F6", "Dm7"], ["Gm7", "C7"],
];
const A_TO_BRIDGE_CHORDS: ChordBar[] = [...A_CHORDS.slice(0, 6), ["Fmaj7"], ["Cm7", "F7"]];
const BRIDGE_CHORDS: ChordBar[] = [
  ["Bbmaj7"], ["Bbm6", "Eb7"], ["Am7"], ["D7"],
  ["Gm7"], ["C7"], ["Am7", "D7"], ["Gm7", "C7"],
];

/** [step inside the bar, note, length in steps] */
type MelodyBar = [number, string, number][];

const A_MELODY: MelodyBar[] = [
  [[1, "C5", 1], [2, "E5", 1], [3, "G5", 2], [5, "F5", 1], [6, "E5", 2]],
  [[0, "F#5", 2], [2, "E5", 1], [3, "D5", 1], [4, "C5", 2], [6, "A4", 2]],
  [[1, "Bb4", 1], [2, "D5", 1], [3, "F5", 2], [5, "E5", 1], [6, "D5", 2]],
  [[0, "E5", 3], [3, "D5", 1], [4, "C5", 1], [5, "Bb4", 1], [6, "G4", 2]],
  [[0, "A4", 1], [1, "C5", 1], [2, "E5", 2], [4, "F#5", 2], [6, "E5", 1], [7, "D5", 1]],
  [[0, "Bb4", 1], [1, "D5", 1], [2, "F5", 1], [3, "A5", 1], [4, "G5", 2], [6, "E5", 1], [7, "C5", 1]],
  [[0, "A4", 2], [2, "C5", 1], [3, "D5", 3]],
  [[4, "G4", 1], [5, "A4", 1], [6, "Bb4", 2]],
];
const A_TO_BRIDGE_MELODY: MelodyBar[] = [
  ...A_MELODY.slice(0, 6),
  [[0, "A4", 1], [1, "C5", 1], [2, "E5", 1], [3, "F5", 5]],
  [[4, "Eb5", 1], [5, "D5", 1], [6, "C5", 1], [7, "A4", 1]],
];
const BRIDGE_MELODY: MelodyBar[] = [
  [[0, "D5", 2], [2, "F5", 1], [3, "A5", 4], [7, "G5", 1]],
  [[0, "F5", 2], [2, "Db5", 2], [4, "C5", 2], [6, "Bb4", 2]],
  [[0, "C5", 1], [1, "E5", 1], [2, "G5", 3], [5, "A5", 1], [6, "G5", 2]],
  [[0, "F#5", 3], [3, "E5", 1], [4, "F#5", 1], [5, "A5", 3]],
  [[0, "G5", 3], [3, "F5", 1], [4, "D5", 2], [6, "Bb4", 2]],
  [[0, "C5", 1], [1, "D5", 1], [2, "E5", 1], [3, "G5", 3], [6, "A5", 2]],
  [[0, "G5", 2], [2, "E5", 2], [4, "F#5", 2], [6, "D5", 2]],
  [[0, "Bb4", 1], [1, "D5", 1], [2, "F5", 2], [4, "E5", 3]],
];

const FORM: { chords: ChordBar[]; melody: MelodyBar[] }[] = [
  { chords: A_CHORDS, melody: A_MELODY },
  { chords: A_TO_BRIDGE_CHORDS, melody: A_TO_BRIDGE_MELODY },
  { chords: BRIDGE_CHORDS, melody: BRIDGE_MELODY },
  { chords: A_CHORDS, melody: A_MELODY },
];

const chordBars = FORM.flatMap((section) => section.chords);
const melodyBars = FORM.flatMap((section) => section.melody);

export const LOOP_STEPS = chordBars.length * STEPS_PER_BAR;
export const LOOP_SECONDS = (LOOP_STEPS / 2) * SECONDS_PER_BEAT;

/** Seconds from the loop start to a step, with the off-beat eighths swung late. */
export function stepToSeconds(step: number): number {
  const beat = Math.floor(step / 2);
  return (beat + (step % 2 === 1 ? SWING : 0)) * SECONDS_PER_BEAT;
}

type PlacedChord = { step: number; length: number; name: string };

const placedChords: PlacedChord[] = chordBars.flatMap((bar, barIndex) => {
  const length = STEPS_PER_BAR / bar.length;
  return bar.map((name, i) => ({ step: barIndex * STEPS_PER_BAR + i * length, length, name }));
});

/** Keeps the fifth under ~D3 so the bass never climbs into the piano. */
function fifthAbove(root: number) {
  return root + 7 <= midi("E3") ? root + 7 : root - 5;
}

// Every chord walks root → fifth → chromatic approach to the next root:
// in a whole bar as half, quarter, quarter; in a half bar as quarter, eighth, eighth.
function bassLine(): ScoreEvent[] {
  return placedChords.flatMap((chord, i) => {
    const root = midi(CHORDS[chord.name].bass);
    const nextRoot = midi(CHORDS[placedChords[(i + 1) % placedChords.length].name].bass);
    const notes: [number, number, number][] =
      chord.length === STEPS_PER_BAR
        ? [[0, root, 4], [4, fifthAbove(root), 2], [6, nextRoot - 1, 2]]
        : [[0, root, 2], [2, fifthAbove(root), 1], [3, nextRoot - 1, 1]];
    return notes.map(([offset, note, length]) => ({ kind: "bass" as const, step: chord.step + offset, length, midi: note }));
  });
}

// Whole-bar chords get the "Charleston" hit (beat 1 and the and-of-2); half-bar chords one hit.
function comping(): ScoreEvent[] {
  return placedChords.flatMap((chord) => {
    const midis = CHORDS[chord.name].voicing.map(midi);
    const hits: [number, number][] = chord.length === STEPS_PER_BAR ? [[0, 2], [3, 4]] : [[0, 3]];
    return hits.map(([offset, length]) => ({ kind: "comp" as const, step: chord.step + offset, length, midis }));
  });
}

function melody(): ScoreEvent[] {
  return melodyBars.flatMap((bar, barIndex) =>
    bar.map(([offset, note, length]) => ({
      kind: "melody" as const,
      step: barIndex * STEPS_PER_BAR + offset,
      length,
      midi: midi(note),
    })),
  );
}

function percussion(): ScoreEvent[] {
  return Array.from({ length: LOOP_STEPS }, (_, step) => {
    const inBar = step % STEPS_PER_BAR;
    const events: ScoreEvent[] = [{ kind: "shaker", step, velocity: step % 2 === 1 ? 1 : 0.55 }];
    if (inBar === 2 || inBar === 6) events.push({ kind: "click", step, velocity: 1 });
    return events;
  }).flat();
}

/** Every event of one loop, ordered by step. */
export const SCORE_EVENTS: ScoreEvent[] = [...bassLine(), ...comping(), ...melody(), ...percussion()].sort(
  (a, b) => a.step - b.step,
);
