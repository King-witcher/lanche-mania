import { describe, expect, it, vi } from "vitest";
import type { PlayContext } from "../../pipeline/context";
import { doKitchenStep } from "./do-kitchen-step";

const cleaned = vi.fn();
const stoveWith = (recipeKey: string | null, readyAt: number | null) =>
  ({
    playerId: "ana",
    now: new Date(0),
    kitchen: { getKitchenView: async () => ({ stoves: [{ id: "s1", recipeKey, readyAt }], counters: [] }), cleanStove: cleaned },
  }) as unknown as PlayContext;

const clean = { type: "clean", stoveId: "s1", recipeKey: "cafe_coado", readyAt: 100 } as const;

describe("doKitchenStep", () => {
  it("empties the dish the player saw", async () => {
    await doKitchenStep(stoveWith("cafe_coado", 100), clean);
    expect(cleaned).toHaveBeenCalledTimes(1);
  });

  it("refuses to take the next dish of the same stove when it is sent again", async () => {
    cleaned.mockClear();
    await expect(doKitchenStep(stoveWith("cafe_coado", 200), clean)).rejects.toThrow("kitchen.stove_empty");
    await expect(doKitchenStep(stoveWith(null, null), clean)).rejects.toThrow("kitchen.stove_empty");
    expect(cleaned).not.toHaveBeenCalled();
  });
});
