import { describe, expect, it } from "vitest";
import { NOW, snapshotWith } from "../../ui/guide/snapshot-fixture";
import { actionId, nextAction } from "./next-action";

const withoutCard = (snapshot: ReturnType<typeof snapshotWith>) => ({ ...snapshot, loyalty: { stamps: 1, canStamp: false, restarted: false, cardRewards: [] } });

describe("nextAction", () => {
  it("serves before starting another dish", () => {
    const ready = { recipeKey: "cafe_coado", cookingStartedAt: NOW - 2, readyAt: NOW - 1, spoilsAt: NOW + 1 };
    expect(nextAction(withoutCard(snapshotWith({ stoves: [{}, ready] })))).toEqual({ type: "serve", stoveId: "stove-1" });
  });

  it("goes on with the other stoves when one is refused", () => {
    const spoiled = { recipeKey: "pao_de_queijo", cookingStartedAt: NOW - 3, readyAt: NOW - 2, spoilsAt: NOW - 1 };
    const snapshot = withoutCard(snapshotWith({ stoves: [spoiled, spoiled] }));
    const first = nextAction(snapshot)!;
    expect(first).toEqual({ type: "clean", stoveId: "stove-0" });
    expect(nextAction(snapshot, new Set([actionId(first)]))).toEqual({ type: "clean", stoveId: "stove-1" });
  });
});
