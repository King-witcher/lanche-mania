import { describe, expect, it } from "vitest";
import { isStillHeard, normalizeSpeech, SPEECH_MAX_LENGTH } from "./speech";

describe("speech", () => {
  it("is one paragraph, without the blank space around it", () => {
    expect(normalizeSpeech("  oi,\n\n gente  ")).toBe("oi, gente");
  });

  it("has to say something, and to fit the balloon", () => {
    expect(() => normalizeSpeech(" \n ")).toThrow("social.speech_empty");
    expect(normalizeSpeech("🍔".repeat(SPEECH_MAX_LENGTH))).toHaveLength(SPEECH_MAX_LENGTH * 2);
    expect(() => normalizeSpeech("a".repeat(SPEECH_MAX_LENGTH + 1))).toThrow("social.speech_too_long");
  });

  it("is news only for a moment", () => {
    const saidAt = new Date("2026-12-24T12:00:00Z");
    expect(isStillHeard(saidAt, new Date("2026-12-24T12:00:04Z"))).toBe(true);
    expect(isStillHeard(saidAt, new Date("2026-12-24T12:01:00Z"))).toBe(false);
  });
});
