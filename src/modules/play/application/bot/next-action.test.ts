import { describe, expect, it } from "vitest";
import { NOW, snapshotWith } from "../../ui/guide/snapshot-fixture";
import { actionId, nextAction } from "./next-action";

const withoutCard = (snapshot: ReturnType<typeof snapshotWith>) => ({ ...snapshot, loyalty: { stamps: 1, canStamp: false } });

describe("nextAction", () => {
  it("serves before starting another dish", () => {
    const ready = { recipeKey: "cafe_coado", prepStepsDone: 1, cookingStartedAt: NOW - 2, readyAt: NOW - 1, spoilsAt: NOW + 1 };
    expect(nextAction(withoutCard(snapshotWith({ stoves: [{}, ready] })))).toEqual({ type: "serve", stoveId: "stove-1" });
  });

  it("goes on with the other stoves when one is refused", () => {
    const preparing = { recipeKey: "pao_de_queijo" };
    const snapshot = withoutCard(snapshotWith({ stoves: [preparing, preparing] }));
    const first = nextAction(snapshot)!;
    expect(first).toEqual({ type: "prepare", stoveId: "stove-0" });
    expect(nextAction(snapshot, new Set([actionId(first)]))).toEqual({ type: "prepare", stoveId: "stove-1" });
  });
});
