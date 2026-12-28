import { describe, expect, it, vi } from "vitest";
import type { PlayContext } from "../../pipeline/context";
import { doKitchenStep } from "./do-kitchen-step";
import { serveDish } from "./serve-dish";

vi.mock("./serve-dish", () => ({ serveDish: vi.fn() }));

const stoveWith = (recipeKey: string | null, readyAt: number | null) =>
  ({
    playerId: "ana",
    now: new Date(0),
    kitchen: { getKitchenView: async () => ({ stoves: [{ id: "s1", recipeKey, readyAt }], counters: [] }) },
  }) as unknown as PlayContext;

const serve = { type: "serve", stoveId: "s1", recipeKey: "cafe_coado", readyAt: 100 } as const;

describe("doKitchenStep", () => {
  it("serves the dish the player saw", async () => {
    await doKitchenStep(stoveWith("cafe_coado", 100), serve);
    expect(serveDish).toHaveBeenCalledTimes(1);
  });

  it("refuses to take the next dish of the same stove when it is sent again", async () => {
    vi.mocked(serveDish).mockClear();
    await expect(doKitchenStep(stoveWith("cafe_coado", 200), serve)).rejects.toThrow("kitchen.stove_empty");
    await expect(doKitchenStep(stoveWith(null, null), serve)).rejects.toThrow("kitchen.stove_empty");
    expect(serveDish).not.toHaveBeenCalled();
  });
});
