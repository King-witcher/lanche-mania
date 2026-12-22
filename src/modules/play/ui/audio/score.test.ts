import { describe, expect, it } from "vitest";
import { LOOP_STEPS, SCORE_EVENTS, midi, stepToSeconds } from "./score";

describe("background music score", () => {
  it("parses note names", () => {
    expect(midi("A4")).toBe(69);
    expect(midi("C4")).toBe(60);
    expect(midi("F#5")).toBe(78);
    expect(midi("Bb2")).toBe(46);
  });

  it("is a 32-bar loop with every event inside it, in order", () => {
    expect(LOOP_STEPS).toBe(32 * 8);
    for (const [i, event] of SCORE_EVENTS.entries()) {
      const end = "length" in event ? event.step + event.length : event.step;
      expect(end).toBeLessThanOrEqual(LOOP_STEPS);
      if (i > 0) expect(event.step).toBeGreaterThanOrEqual(SCORE_EVENTS[i - 1].step);
    }
  });

  it("keeps melody over the piano and the bass under it", () => {
    const pitches = (kind: string) =>
      SCORE_EVENTS.flatMap((e) => (e.kind === kind ? ("midis" in e ? e.midis : "midi" in e ? [e.midi] : []) : []));
    expect(Math.min(...pitches("melody"))).toBeGreaterThanOrEqual(Math.max(...pitches("bass")));
    expect(Math.min(...pitches("melody"))).toBeGreaterThanOrEqual(midi("G4"));
    expect(Math.max(...pitches("bass"))).toBeLessThan(Math.min(...pitches("comp")));
  });

  it("leaves the root to the bass: piano voicings never double it", () => {
    for (const comp of SCORE_EVENTS) {
      if (comp.kind !== "comp") continue;
      // The bass note sounding under the hit is the chord's root (the Charleston's 2nd hit falls inside it).
      const root = SCORE_EVENTS.findLast((e) => e.kind === "bass" && e.step <= comp.step);
      if (root?.kind !== "bass") throw new Error(`no bass under the chord at step ${comp.step}`);
      expect(comp.midis.map((m) => m % 12)).not.toContain(root.midi % 12);
    }
  });

  it("swings the off-beat eighths late, never past the next beat", () => {
    const beat = stepToSeconds(2);
    expect(stepToSeconds(1)).toBeGreaterThan(beat / 2);
    expect(stepToSeconds(1)).toBeLessThan(beat);
  });
});
