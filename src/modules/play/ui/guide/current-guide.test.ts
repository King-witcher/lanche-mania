import { describe, expect, it } from "vitest";
import { MINUTE } from "@/shared/kernel";
import { currentGuide } from "./current-guide";
import { NOW, type Setup, snapshotWith } from "./snapshot-fixture";

const guideWith = (setup: Setup) => currentGuide(snapshotWith(setup), NOW)!;

const CUSTOMERS = { key: "primeiros_clientes", progress: 3, target: 10 };
const SEATS = { key: "mais_lugares", progress: 4, target: 6 };
const BATCH = { key: "fornada", progress: 0, target: 2 };
const COFFEE_ON_SALE = { recipeKey: "cafe_coado", servings: 7 } as const;

describe("currentGuide", () => {
  it("follows the first mission while there is something to do about it", () => {
    const guide = guideWith({ missions: [CUSTOMERS, SEATS, BATCH] });
    expect(guide.mission.key).toBe("primeiros_clientes");
    expect(guide.others.map((m) => m.key)).toEqual(["mais_lugares", "fornada"]);
  });

  it("moves on to the next lesson while the first mission only waits for customers", () => {
    const guide = guideWith({ missions: [CUSTOMERS, SEATS, BATCH], counters: [COFFEE_ON_SALE] });
    expect(guide.mission.key).toBe("mais_lugares");
    expect(guide.step.target).toEqual({ kind: "shop", section: "chair" });
  });

  it("stays on the first mission when every one of them waits", () => {
    const cooking = { recipeKey: "pao_de_queijo", cookingStartedAt: NOW, readyAt: NOW + MINUTE, spoilsAt: NOW + 9 * MINUTE } as const;
    const guide = guideWith({ missions: [CUSTOMERS, BATCH], counters: [COFFEE_ON_SALE], stoves: [cooking, cooking] });
    expect(guide.mission.key).toBe("primeiros_clientes");
    expect(guide.step.target).toBeNull();
  });

  it("highlights what any mission in progress wants", () => {
    const guide = guideWith({ missions: [CUSTOMERS, SEATS, BATCH] });
    expect(guide.wantedRecipeKey).toBe("pao_de_queijo");
    expect(guide.wantedShopSection).toBe("chair");
  });

  it("asks for the claim only when nothing is in progress", () => {
    const done = { ...SEATS, progress: 6, completed: true };
    const busy = guideWith({ missions: [done, BATCH] });
    expect(busy.mission.key).toBe("fornada");
    expect(busy.claimable.map((m) => m.key)).toEqual(["mais_lugares"]);
    expect(guideWith({ missions: [done] }).step.target).toEqual({ kind: "panel", panel: "missions" });
  });
});

describe("currentGuide while every mission waits", () => {
  const batch = { recipeKey: "pao_de_queijo", cookingStartedAt: NOW, readyAt: NOW + 9 * MINUTE, spoilsAt: NOW + 99 * MINUTE } as const;
  const BATCHES = { key: "fornada", progress: 0, target: 1 };
  const setup: Setup = { missions: [BATCHES, CUSTOMERS], stoves: [batch, {}], counters: [COFFEE_ON_SALE, {}], customersPerHour: 60 };

  it("keeps the counters full with something quick on the idle stove", () => {
    const guide = guideWith(setup);
    expect(guide.mission.key).toBe("fornada");
    expect(guide.step).toEqual({
      text: "O balcão esvazia logo: toque no fogão e escolha Café coado.",
      target: { kind: "stove", stoveId: "stove-1" },
    });
    expect(guide.wantedRecipeKey).toBe("cafe_coado");
  });

  it("does not pile up food nor offer what no counter could take", () => {
    expect(guideWith({ ...setup, counters: [{ ...COFFEE_ON_SALE, servings: 20 }, {}] }).step.target).toBeNull();
    const taken = [{ recipeKey: "misto_quente", servings: 2 }, {}] as const;
    // The bread on the stove takes the empty counter.
    expect(guideWith({ ...setup, counters: [...taken] }).step.target).toBeNull();
  });

  it("offers what is not for sale yet, for a more varied menu", () => {
    const juice = { recipeKey: "suco_de_laranja", servings: 3 };
    const at = (extra: Setup) => guideWith({ ...setup, level: 2, counters: [juice, {}, {}], ...extra });
    expect(at({}).wantedRecipeKey).toBe("cafe_coado");
    // The bread takes the only empty counter: more juice is what there is room for.
    expect(at({ counters: [juice, {}] }).wantedRecipeKey).toBe("suco_de_laranja");
    // The coffee on the way is enough for now, whatever the third stove could make.
    const coffee = { ...batch, recipeKey: "cafe_coado", readyAt: NOW + MINUTE };
    expect(at({ stoves: [batch, coffee, {}], counters: [{ ...juice, servings: 9 }, {}, {}] }).step.target).toBeNull();
  });
});

describe("currentGuide with a dish that no counter takes", () => {
  const juice = { recipeKey: "suco_de_laranja", cookingStartedAt: NOW - 9, readyAt: NOW - 1, spoilsAt: NOW + 99 * MINUTE } as const;
  const full = [COFFEE_ON_SALE, { recipeKey: "pao_de_queijo", servings: 20 }] as const;
  const setup: Setup = { level: 2, missions: [SEATS], stoves: [juice, {}], counters: [...full] };

  it("sells the way out before any other lesson", () => {
    const guide = guideWith(setup);
    expect(guide.step).toEqual({
      text: "Suco de laranja espera um balcão livre: compre mais um na Loja.",
      target: { kind: "shop", section: "counter" },
    });
    expect(guide.wantedShopSection).toBe("counter");
  });

  it("stays on the lesson when one cannot be bought, or would not be what is missing", () => {
    const others = ["misto_quente", "pao_na_chapa"].map((recipeKey) => ({ recipeKey, servings: 9 }));
    const taken = [...full, ...others];
    for (const extra of [{ level: 1 }, { coins: 900 }, { counters: taken }]) {
      expect(guideWith({ ...setup, ...extra }).step.target).toEqual({ kind: "shop", section: "chair" });
    }
  });
});

describe("currentGuide in the tutorial", () => {
  it("does not send anyone to the shop before the first customer has eaten", () => {
    const snapshot = snapshotWith({ missions: [SEATS, CUSTOMERS], counters: [{ ...COFFEE_ON_SALE, servings: 20 }] });
    const guide = currentGuide(snapshot, NOW, "welcome")!;
    expect(guide.mission.key).toBe("primeiros_clientes");
    expect(guide.step.text).toMatch(/primeiro cliente já está a caminho/);
    expect(currentGuide(snapshot, NOW, "opening")!.step.target).toEqual({ kind: "shop", section: "chair" });
  });
});

describe("currentGuide after the lessons", () => {
  const LEVEL = { key: "nivel_dez", progress: 9, target: 10 };
  const SEASONING = { key: "toque_de_tempero", progress: 0, target: 30 };

  it("stays away, except for a mission that teaches something new", () => {
    expect(currentGuide(snapshotWith({ level: 10, learning: false, missions: [LEVEL] }), NOW)).toBeNull();
    const guide = guideWith({ level: 10, learning: false, missions: [LEVEL, SEASONING] });
    expect(guide.mission.key).toBe("toque_de_tempero");
    expect(guide.others).toEqual([]);
    expect(guide.wantedShopSection).toBe("seasoning");
    expect(guide.pointing).toBe(false);
  });

  it("points at the pantry button, which is new, once there is something to use", () => {
    const counters = [{ recipeKey: "coxinha", servings: 8 }];
    const guide = guideWith({ level: 10, learning: false, missions: [SEASONING], pantry: { cheiro_verde: 50 }, counters });
    expect(guide.pointing).toBe(true);
  });
});
