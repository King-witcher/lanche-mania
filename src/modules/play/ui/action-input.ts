/** Validation shared by the server actions. Not a "use server" file: those may only export async functions. */
import { z } from "zod";
import { messageFor, PlayError } from "../application/pipeline/messages";
import type { Failure } from "../application/pipeline/failure";

/** Lowercase like the database writes them: ids are also compared as text. */
export const id = z.uuid().toLowerCase();

export const tile = z.number().int().min(0).max(100);

/** A letter as the screen sends it. The length is only a sanity limit: the social module owns the real one. */
export const letter = z.object({ letterId: id, neighborId: id, text: z.string().max(5_000) });
export type LetterInput = z.infer<typeof letter>;

/** A catalog key. */
export const key = z.string().min(1).max(64);

/** A present as the screen sends it; the note, like a letter. */
export const gift = z.object({ giftId: id, neighborId: id, furnitureKey: key, note: z.string().max(5_000) });
export type GiftInput = z.infer<typeof gift>;

/** Pieces to swap for another model; only a sanity limit on how many: more than the biggest room holds. */
export const swap = z.object({ itemId: id, fromKey: key, toKey: key, quantity: z.int().min(1).max(400) });
export type SwapInput = z.infer<typeof swap>;

/** What the player did at the stoves since the last answer; only a sanity limit on how many: more than the biggest kitchen holds. */
export const kitchenSteps = z
  .array(z.discriminatedUnion("type", [z.object({ type: z.literal("cook"), stoveId: id, recipeKey: key }), z.object({ type: z.enum(["serve", "clean"]), stoveId: id, recipeKey: key, readyAt: z.number() })]))
  .min(1)
  .max(100);
export type KitchenStepInput = z.infer<typeof kitchenSteps>[number];

export const invalidInput = (): Failure => ({
  ok: false,
  code: PlayError.invalidInput,
  error: messageFor(PlayError.invalidInput),
});
