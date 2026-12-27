import { describe, expect, it } from "vitest";
import { addLine, type PlayerLine, readLines } from "./player-words";

const MINUTE = 60_000;
const say = (...texts: string[]) => texts.reduce<PlayerLine[]>((lines, text, i) => addLine(lines, { id: `${i}`, text }, MINUTE), []);
const texts = (lines: readonly PlayerLine[]) => lines.map(({ text }) => text);

describe("player words", () => {
  it("keeps what was said before, up to three lines", () => {
    expect(texts(say("uma", "duas"))).toEqual(["uma", "duas"]);
    expect(texts(say("uma", "duas", "três", "quatro"))).toEqual(["duas", "três", "quatro"]);
  });

  it("waits, however long, for somebody to be here", () => {
    const lines = say("oi");
    expect(readLines(lines, 60 * MINUTE, 0)).toEqual({ lines, read: null });
    expect(readLines(lines, 60 * MINUTE, MINUTE + 1).read?.text).toBe("oi");
  });

  it("does not wait for whoever was using the game just before", () => {
    expect(readLines(say("oi"), MINUTE, MINUTE - 1_000).read?.text).toBe("oi");
  });

  it("gives each line its own time, the oldest first and longer for a longer one", () => {
    const [long, short] = say("a".repeat(120), "tchau");
    expect(long.leftMs).toBeGreaterThan(short.leftMs);
    const { lines, read } = readLines([long, short], long.leftMs, MINUTE);
    expect(read).toEqual(long);
    expect(lines).toEqual([short]);
  });
});
