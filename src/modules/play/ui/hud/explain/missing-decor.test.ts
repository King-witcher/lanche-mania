import { expect, it } from "vitest";
import { DECOR_GROUPS, type DecorGroup, type RoomDecor } from "@/modules/cafe/client";
import { missingDecorText } from "./missing-decor";

/** A room where 6 pieces of decor count, and 2 of any other group; of each group in `plain`, one is still the one of the start. */
const room = (decor: number, plain: readonly DecorGroup[] = [], nice = 1): RoomDecor => {
  const others = DECOR_GROUPS.map((group) => [group, { pieces: nice, limit: 2, plain: plain.includes(group) ? 1 : 0 }]);
  return { groups: { ...Object.fromEntries(others), decor: { pieces: decor, limit: 6, plain: 0 } }, points: 0 };
};
const FURNITURE = DECOR_GROUPS.filter((group) => group !== "decor");

it("says what the room still lacks, in a few words, and nothing once it is complete", () => {
  expect(missingDecorText(room(3))).toBe("Falta pôr 3 enfeites.");
  expect(missingDecorText(room(9, ["chair"]))).toBe("Falta trocar cadeiras.");
  expect(missingDecorText(room(5, ["door", "floor"]))).toBe("Falta pôr 1 enfeite e trocar piso e porta.");
  expect(missingDecorText(room(1, FURNITURE))).toBe("Falta pôr 5 enfeites e trocar as peças simples.");
  expect(missingDecorText(room(6))).toBeNull();
});

it("deixa em paz as peças simples de quem já tem tantas quantas contam", () => {
  expect(missingDecorText(room(6, ["chair", "stove"], 2))).toBeNull();
});
