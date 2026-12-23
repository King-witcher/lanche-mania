import type { CharacterKey } from "./types";

/** What a change is to the player. Each kind is a section of the dialog, in the order of `PATCH_NOTE_KINDS`. */
export type PatchNoteKind = "new" | "balance" | "improvement";

export type PatchNote = {
  kind: PatchNoteKind;
  title: string;
  /** One or two sentences, to the player. */
  text: string;
  /** Keys of recipes, furniture, surfaces, seasonings or potions, to show their art. */
  items?: readonly string[];
  /** The customer the note is about, to show their picture. */
  character?: CharacterKey;
};

export type Release = {
  /** 1, 2, 3... Each browser remembers the last one it showed: never renumber. */
  version: number;
  /** Day it was released: "2026-12-23". */
  date: string;
  title: string;
  notes: readonly PatchNote[];
};
