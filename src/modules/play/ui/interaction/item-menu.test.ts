import { describe, expect, it } from "vitest";
import type { PlacedItemView } from "@/modules/cafe/client";
import type { StoveView } from "@/modules/kitchen/client";
import { MINUTE } from "@/shared/kernel";
import { NOW, snapshotWith, type Setup } from "../guide/snapshot-fixture";
import { itemMenu } from "./item-menu";

const placed = (id: string, furnitureKey: string, kind: PlacedItemView["kind"]): PlacedItemView => ({ id, furnitureKey, kind, x: 0, y: 0, rotation: 0 });
const plainStove = placed("stove-0", "fogao_simples", "stove");

const cookingUntil = (readyAt: number, spoilsAt = readyAt + 60 * MINUTE): Partial<StoveView> => ({
  recipeKey: "cafe_coado",
  cookingStartedAt: NOW - 10 * MINUTE,
  readyAt,
  spoilsAt,
});

function menuOf(item: PlacedItemView, setup: Setup) {
  const menu = itemMenu(item, snapshotWith(setup), NOW)!;
  const enabled = [...menu.changes, ...menu.layout].filter(({ disabled }) => !disabled).map(({ action }) => action);
  return { ...menu, enabled };
}

describe("itemMenu", () => {
  it("improves, stores or sells an empty stove without cooking first", () => {
    const { enabled } = menuOf(plainStove, { level: 30 });
    expect(enabled).toEqual(["swap", "move", "rotate", "store", "sell"]);
  });

  it("keeps a stove with a dish in the room, but still lets it be improved", () => {
    const { enabled, hasFood } = menuOf(plainStove, { level: 30, stoves: [cookingUntil(NOW + MINUTE)] });
    expect(hasFood).toBe(true);
    expect(enabled).toEqual(["swap", "discard", "move", "rotate"]);
  });

  it("offers no way to get rid of a trophy", () => {
    const { enabled } = menuOf(placed("decor-0", "dois_gatos", "decor"), {});
    expect(enabled).toEqual(["move", "rotate", "store"]);
  });

  it("does not throw away a spoiled dish: a click cleans it", () => {
    const { enabled } = menuOf(plainStove, { stoves: [cookingUntil(NOW - 2 * MINUTE, NOW - MINUTE)] });
    expect(enabled).not.toContain("discard");
  });

  it("swaps a counter for another model even with food on it, once there is one for the level", () => {
    const counter = placed("counter-0", "balcao_madeira", "counter");
    const counters = [{ recipeKey: "pao_de_queijo", servings: 3 }];
    expect(menuOf(counter, { level: 8, counters }).enabled).toEqual(["swap", "discard", "move", "rotate"]);
    expect(menuOf(counter, { level: 8 }).enabled).toContain("swap");
    expect(menuOf(counter, { level: 4 }).enabled).not.toContain("swap");
  });

  it("offers an improved stove both its next level and other models, and at the last level only the models", () => {
    const offersOf = (key: string) =>
      menuOf(placed("stove-0", key, "stove"), { level: 30 }).enabled.filter((action) => action === "upgrade" || action === "swap");
    expect(offersOf("fogao_industrial")).toEqual(["upgrade", "swap"]);
    expect(offersOf("fogao_industrial_3")).toEqual(["swap"]);
  });

  it("does not offer the kitchen actions for other furniture", () => {
    expect(menuOf(placed("table-0", "mesa_quadrada", "table"), {}).enabled).toEqual(["swap", "move", "rotate", "store", "sell"]);
    expect(menuOf(placed("plant", "vaso_planta", "decor"), {}).enabled).toEqual(["move", "rotate", "store", "sell"]);
  });
});
