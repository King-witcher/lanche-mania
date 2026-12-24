import { cafeTitle } from "../../application/cafe-title";
import type { CafeShowcase } from "../../application/showcase/cafe-showcase";

/**
 * What the letters of the sign (fredoka-600.ttf) can write. `next/og` would look for anything else,
 * emoji included, on somebody else's server, and without an answer there would be no picture.
 */
const UNWRITABLE = /[^\u0020-\u007e\u00a1-\u00a8\u00aa-\u00ac\u00af-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2026]/gu;

/** "ő" goes on the sign as "o": the font only has the accents of Western Europe. */
const plainer = (letter: string): string => letter.normalize("NFD").charAt(0);

const writable = (text: string): string =>
  text
    .normalize("NFC")
    .replace(/[\u0100-\u024f]/g, plainer)
    .replace(UNWRITABLE, "")
    .replace(/\s+/g, " ")
    .trim();

/** The café's name as the sign can write it; the username, always plain letters, saves the ones with nothing left. */
export function signTitle({ cafeName, displayName, username }: CafeShowcase["owner"]): string {
  const ownName = writable(cafeName ?? "");
  return cafeTitle({ cafeName: ownName || null, displayName: writable(displayName) || username });
}
