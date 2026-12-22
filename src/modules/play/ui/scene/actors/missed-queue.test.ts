import { describe, expect, it } from "vitest";
import { MissedQueue } from "./missed-queue";

function walkIns(queue: MissedQueue): number {
  let count = 0;
  while (queue.take()) count += 1;
  return count;
}

describe("MissedQueue", () => {
  it("brings in only the growth of the total, at most 2 at a time", () => {
    const queue = new MissedQueue(0);
    queue.update(1, false);
    expect(walkIns(queue)).toBe(1);
    queue.update(1, false);
    expect(walkIns(queue)).toBe(0);
    queue.update(200, false);
    expect(walkIns(queue)).toBe(2);
  });

  it("drops late complaints once there is food, and does not bring them back when it runs out", () => {
    const queue = new MissedQueue(0);
    queue.update(200, false);
    queue.update(200, true);
    expect(walkIns(queue)).toBe(0);
    queue.update(200, false);
    expect(walkIns(queue)).toBe(0);
    queue.update(201, false);
    expect(walkIns(queue)).toBe(1);
  });

  it("does not repeat what an earlier scene showed", () => {
    const queue = new MissedQueue(200);
    queue.update(200, false);
    expect(walkIns(queue)).toBe(0);
  });
});
