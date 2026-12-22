import { describe, expect, it } from "vitest";
import { CUSTOMERS } from "@/modules/catalog";
import { Cast } from "./cast";

describe("Cast", () => {
  it("shows everyone before repeating, when nobody stays", () => {
    const cast = new Cast(() => 0.5);
    const seen = CUSTOMERS.map(() => cast.next(new Set()).key);
    expect(new Set(seen).size).toBe(CUSTOMERS.length);
  });

  it("never puts someone in two places, and still answers with the whole cast in", () => {
    const cast = new Cast(() => 0.99);
    const present = new Set<string>();
    for (let i = 0; i < CUSTOMERS.length; i++) {
      const { key } = cast.next(present);
      expect(present.has(key)).toBe(false);
      present.add(key);
    }
    expect(cast.next(present)).toBeDefined();
  });

  it("likes to bring someone who knows who is there", () => {
    const cast = new Cast(() => 0);
    expect(["waldir", "aurora", "kenji"]).toContain(cast.next(new Set(["osvaldo"])).key);
  });

  it("brings Dalva and Teresa together about a quarter of the time, not always", () => {
    let seed = 1;
    const random = () => (seed = (seed * 16_807) % 2_147_483_647) / 2_147_483_647;
    for (const [here, friend] of [["teresa", "dalva"], ["dalva", "teresa"]]) {
      const met = Array.from({ length: 2_000 }, () => new Cast(random).next(new Set([here])).key).filter((key) => key === friend);
      expect(met.length / 2_000).toBeGreaterThan(0.22);
      expect(met.length / 2_000).toBeLessThan(0.36);
    }
  });
});
