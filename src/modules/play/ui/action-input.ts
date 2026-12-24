/** Validation shared by the server actions. Not a "use server" file: those may only export async functions. */
import { z } from "zod";
import { messageFor, PlayError } from "../application/messages";
import type { Failure } from "../application/failure";

/** Lowercase like the database writes them: ids are also compared as text. */
export const id = z.uuid().toLowerCase();

export const tile = z.number().int().min(0).max(100);

/** A letter as the screen sends it. The length is only a sanity limit: the social module owns the real one. */
export const letter = z.object({ letterId: id, neighborId: id, text: z.string().max(5_000) });
export type LetterInput = z.infer<typeof letter>;

export const invalidInput = (): Failure => ({
  ok: false,
  code: PlayError.invalidInput,
  error: messageFor(PlayError.invalidInput),
});
