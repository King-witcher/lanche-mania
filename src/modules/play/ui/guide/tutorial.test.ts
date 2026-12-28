import { describe, expect, it } from "vitest";
import { MISSIONS } from "@/modules/catalog";
import { snapshotWith } from "./snapshot-fixture";
import { canDecorate, canEditPiece, onlyDishAt, shopSectionsAt, showsPanel, tutorialStage } from "./tutorial";

const first = { key: MISSIONS[0].key, progress: 0, target: 1 };
const served = (level: number) => {
  const snapshot = snapshotWith({ level });
  return { ...snapshot, progress: { ...snapshot.progress, servedRecipeKeys: ["cafe_coado"] } };
};

describe("tutorialStage", () => {
  const stage = (snapshot: ReturnType<typeof snapshotWith>, customersSeen = 0) => tutorialStage(snapshot, customersSeen);

  it("opens the screen little by little: the coffee, the second dish, the chairs, everything", () => {
    expect(stage(snapshotWith({ missions: [first] }))).toBe("coffee");
    expect(stage(served(1))).toBe("welcome");
    expect(stage(served(1), 1)).toBe("opening");
    expect(stage(served(2))).toBe("free");
  });

  it("only offers what the current step needs", () => {
    expect(onlyDishAt("coffee")).toBe("cafe_coado");
    expect(onlyDishAt("opening")).toBeUndefined();
    expect(showsPanel("coffee", "shop")).toBe(false);
    // Buying chairs empties the room: not before the first customer was seen eating.
    expect(showsPanel("welcome", "shop")).toBe(false);
    expect(showsPanel("opening", "shop")).toBe(true);
    expect(showsPanel("opening", "neighbors")).toBe(false);
    expect(shopSectionsAt("opening", false)).toEqual(["chair"]);
    expect(shopSectionsAt("free", false)).toBeNull();
  });

  it("always leaves a way back when a table was sold or a piece was stored", () => {
    expect(shopSectionsAt("opening", true)).toEqual(["chair", "table"]);
    expect(canDecorate("opening", true)).toBe(true);
    // Nothing stored: the editor would only empty the room.
    expect(canDecorate("opening", false)).toBe(false);
    expect(canDecorate("free", false)).toBe(true);
  });

  it("does not let a beginner sell the kitchen, only fix the chairs", () => {
    expect(canEditPiece("coffee", "chair")).toBe(false);
    expect(canEditPiece("opening", "chair")).toBe(true);
    expect(canEditPiece("opening", "stove")).toBe(false);
    expect(canEditPiece("free", "stove")).toBe(true);
  });
});
