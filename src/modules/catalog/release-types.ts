import type { CharacterKey } from "./types";

/** What a change is to the player. Each kind is a section of the dialog, in the order of `PATCH_NOTE_KINDS`. */
export type PatchNoteKind = "new" | "balance" | "improvement";

export type PatchNote = {
  kind: PatchNoteKind;
  title: string;
  /** One or two sentences, to the player. */
  text: string;
  /** Keys of recipes, furniture, surfaces, seasonings, potions or comfort levels, to show their art, name and level: what is new in the game. */
  items?: readonly string[];
  /** The same keys, only to illustrate the text: no name and no level. */
  pictures?: readonly string[];
  /** The customer the note is about, to show their picture. */
  character?: CharacterKey;
  /** `gm-icon-*` class of the button or panel the note is about, when nothing of the catalog illustrates it. */
  icon?: string;
};

export type Release = {
  /** 1, 2, 3... (0 and below: `early-releases.ts`). Each browser remembers the last one it showed: never renumber. */
  version: number;
  /** Day it was released: "2026-12-23". */
  date: string;
  title: string;
  notes: readonly PatchNote[];
};
