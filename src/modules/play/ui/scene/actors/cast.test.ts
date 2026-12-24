import { describe, expect, it } from "vitest";
import { CUSTOMERS } from "@/modules/catalog";
import { Cast } from "./cast";

function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16_807) % 2_147_483_647;
    return state / 2_147_483_647;
  };
}

describe("Cast", () => {
  it("lets who just came rest, and still shows everyone", () => {
    const cast = new Cast(seeded(3));
    const came = Array.from({ length: 300 }, () => cast.next({ present: new Set() }).key);
    came.forEach((key, i) => {
      expect(came.slice(Math.max(0, i - 4), i)).not.toContain(key);
    });
    expect(new Set(came).size).toBe(CUSTOMERS.length);
  });

  it("never puts someone in two places, and still answers with the whole cast in", () => {
    const cast = new Cast(() => 0.99);
    const present = new Set<string>();
    for (let i = 0; i < CUSTOMERS.length; i++) {
      const { key } = cast.next({ present });
      expect(present.has(key)).toBe(false);
      present.add(key);
    }
    expect(cast.next({ present })).toBeDefined();
  });

  it("draws the fans of a dish about three times as often, and other people too", () => {
    const random = seeded(7);
    const came = Array.from({ length: 5_000 }, () => new Cast(random).next({ present: new Set(), dish: "caldo_verde" }).key);
    // Aurora is the only fan: 3 chances, against 1 of everybody else.
    expect(came.filter((key) => key === "aurora").length / came.length).toBeCloseTo(3 / (CUSTOMERS.length + 2), 1);
    expect(new Set(came).size).toBe(CUSTOMERS.length);
  });

  it("brings Aurora less often to a café with few stars, and a bit more to one with 5", () => {
    const random = seeded(11);
    const visits = (stars?: number) =>
      Array.from({ length: 60_000 }, () => new Cast(random).next({ present: new Set(), stars }).key).filter((key) => key === "aurora").length;
    const usual = visits();
    expect(visits(1) / usual).toBeCloseTo(0.3, 1);
    const withFive = visits(5) / usual;
    expect(withFive).toBeGreaterThan(1.1);
    expect(withFive).toBeLessThan(1.3);
    // Thousands of draws: on a busy computer they go past the usual 5 s.
  }, 30_000);

  it("likes to bring someone who knows who is there", () => {
    const cast = new Cast(() => 0);
    expect(["waldir", "aurora", "kenji"]).toContain(cast.next({ present: new Set(["osvaldo"]) }).key);
  });

  it("does not count on who is already going home", () => {
    const cast = new Cast(() => 0);
    const { key } = cast.next({ present: new Set(["osvaldo"]), staying: new Set() });
    expect(key).toBe(CUSTOMERS.find((c) => c.key !== "osvaldo")!.key);
  });

  it("sometimes brings a friend along, never a rival nor somebody already here", () => {
    const random = seeded(5);
    const friends = Array.from({ length: 1_000 }, () => new Cast(random).friendOf("osvaldo", { present: new Set(["osvaldo", "kenji"]) })?.key);
    expect(new Set(friends)).toEqual(new Set([undefined, "waldir", "zuleide"]));
    expect(friends.filter(Boolean).length / 1_000).toBeCloseTo(0.35, 1);
  });

  it("brings Dalva and Teresa together about 4 times in 10, not always", () => {
    const random = seeded(1);
    for (const [here, friend] of [["teresa", "dalva"], ["dalva", "teresa"]]) {
      const met = Array.from({ length: 2_000 }, () => new Cast(random).next({ present: new Set([here]) }).key).filter((key) => key === friend);
      expect(met.length / 2_000).toBeGreaterThan(0.36);
      expect(met.length / 2_000).toBeLessThan(0.48);
    }
  });
});
