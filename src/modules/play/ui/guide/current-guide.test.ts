import { describe, expect, it } from "vitest";
import { MINUTE } from "@/shared/kernel";
import { currentGuide } from "./current-guide";
import { NOW, snapshotWith, type Setup } from "./snapshot-fixture";

const guideWith = (setup: Setup) => currentGuide(snapshotWith(setup), NOW)!;

const CUSTOMERS = { key: "primeiros_clientes", progress: 3, target: 10 };
const SEATS = { key: "mais_lugares", progress: 0, target: 2 };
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
    const done = { ...SEATS, progress: 2, completed: true };
    const busy = guideWith({ missions: [done, BATCH] });
    expect(busy.mission.key).toBe("fornada");
    expect(busy.claimable.map((m) => m.key)).toEqual(["mais_lugares"]);
    expect(guideWith({ missions: [done] }).step.target).toEqual({ kind: "panel", panel: "missions" });
  });
});
