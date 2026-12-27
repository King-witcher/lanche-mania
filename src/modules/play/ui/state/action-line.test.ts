import { describe, expect, it } from "vitest";
import { createActionLine } from "./action-line";

/** An action that ends when the test says so. */
function slowAction<T>() {
  let finish: (value: T) => void = () => {};
  const answer = new Promise<T>((resolve) => {
    finish = resolve;
  });
  return { answer, finish };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("createActionLine", () => {
  it("runs one at a time, in order, and gives each one its own answer", async () => {
    const line = createActionLine(() => {});
    const started: string[] = [];
    const slow = slowAction<string>();
    const first = line.add(() => {
      started.push("first");
      return slow.answer;
    });
    const second = line.add(async () => {
      started.push("second");
      return "b";
    });
    await settle();
    expect(started).toEqual(["first"]);
    slow.finish("a");
    expect(await Promise.all([first, second])).toEqual(["a", "b"]);
    expect(started).toEqual(["first", "second"]);
  });

  it("goes on after one that fails", async () => {
    const line = createActionLine(() => {});
    const broken = line.add(() => Promise.reject(new Error("oops")));
    const next = line.add(async () => "ok");
    await expect(broken).rejects.toThrow("oops");
    expect(await next).toBe("ok");
  });

  it("is busy from the first click to the last answer", async () => {
    const changes: boolean[] = [];
    const line = createActionLine((isBusy) => changes.push(isBusy));
    const both = [line.add(async () => 1), line.add(async () => 2)];
    // At once: the button that was clicked is disabled before a second click.
    expect(changes).toEqual([true]);
    await Promise.all(both);
    expect(changes).toEqual([true, false]);
    expect(line.isBusy()).toBe(false);
  });
});
