import { describe, expect, it, vi } from "vitest";
import { Memo } from "./memo";

describe("Memo", () => {
  it("shares one load between callers, also when they ask at the same time", async () => {
    const memo = new Memo<number>();
    const load = vi.fn(async () => 1);

    expect(await Promise.all([memo.read("ana", load), memo.read("ana", load)])).toEqual([1, 1]);
    expect(await memo.read("ana", load)).toBe(1);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("keeps each key apart and loads again only what was forgotten", async () => {
    const memo = new Memo<string>();
    const load = vi.fn(async (value: string) => value);
    await memo.read("ana", () => load("a1"));
    await memo.read("bia", () => load("b1"));

    memo.forget("ana");

    expect(await memo.read("ana", () => load("a2"))).toBe("a2");
    expect(await memo.read("bia", () => load("b2"))).toBe("b1");
  });

  it("applies every change made at the same time, and none to what was never read", async () => {
    const memo = new Memo<number[]>();
    await memo.read("ana", async () => []);

    memo.change("ana", (list) => [...list, 1]);
    memo.change("ana", (list) => [...list, 2]);
    memo.change("bia", (list) => [...list, 3]);

    expect(await memo.read("ana", async () => [])).toEqual([1, 2]);
    expect(await memo.read("bia", async () => [9])).toEqual([9]);
  });

  it("does not remember a load that failed", async () => {
    const memo = new Memo<number>();
    await expect(memo.read("ana", () => Promise.reject(new Error("down")))).rejects.toThrow("down");
    expect(await memo.read("ana", async () => 1)).toBe(1);
  });
});
