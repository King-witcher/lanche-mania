import { describe, expect, it } from "vitest";
import { firstToOpen, type Waiting } from "./first-to-open";

const everything: Waiting = {
  levelUp: { from: 3, to: 4 },
  refund: 500,
  releases: [{ version: 9, date: "2026-12-27", title: "Novidade", notes: [] }],
  scratchCard: true,
  farewell: {
    filledAt: 1,
    times: { next: { kind: "at", at: 2 }, food: { servings: 1, endsAt: 3 }, firstSpoilsAt: 4, spoiled: 0 },
    foodLasts: true,
  },
};

describe("firstToOpen", () => {
  it("opens one at a time: level, refund, what changed, scratch card, goodbye", () => {
    const kinds: (string | undefined)[] = [];
    let waiting = everything;
    kinds.push(firstToOpen(waiting)?.kind);
    waiting = { ...waiting, levelUp: null };
    kinds.push(firstToOpen(waiting)?.kind);
    waiting = { ...waiting, refund: 0 };
    kinds.push(firstToOpen(waiting)?.kind);
    waiting = { ...waiting, releases: [] };
    kinds.push(firstToOpen(waiting)?.kind);
    waiting = { ...waiting, scratchCard: false };
    kinds.push(firstToOpen(waiting)?.kind);
    waiting = { ...waiting, farewell: null };
    kinds.push(firstToOpen(waiting)?.kind);
    expect(kinds).toEqual(["level-up", "refund", "whats-new", "scratch-card", "farewell", undefined]);
  });
});
