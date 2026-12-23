import type { RoomPieces, StoredFurniture } from "@/modules/cafe/client";
import {
  FURNITURE,
  STYLE_LINES,
  SURFACES,
  shopKeyOf,
  type Furniture,
  type StyleLine,
  type StyleLineKey,
  type Surface,
} from "@/modules/catalog";
import { unlocksBetween } from "../../../application/level-unlocks";

export type LineSummary = {
  line: StyleLine;
  /** How many different pieces it has, and how many of them the player has, in the room or in the chest. */
  total: number;
  owned: number;
  firstLevel: number;
};

type Belongings = Pick<RoomPieces, "items"> & { stored: readonly StoredFurniture[]; ownedSurfaceKeys: readonly string[] };

export const furnitureOf = (line: StyleLineKey): Furniture[] => FURNITURE.filter((piece) => piece.line === line);
export const surfacesOf = (line: StyleLineKey): Surface[] => SURFACES.filter((piece) => piece.line === line);

/** What the player has, by the key the shop sells: every color and improvement of a piece is that same piece. */
export function ownedShopKeys({ items, stored, ownedSurfaceKeys }: Belongings): ReadonlySet<string> {
  return new Set([...[...items, ...stored].map(({ furnitureKey }) => furnitureKey), ...ownedSurfaceKeys].map(shopKeyOf));
}

/**
 * The gallery of collections: the ones the player has started, then the others already unlocked, then a peek at
 * the next to unlock, like the rest of the shop (shelf.ts). What comes after it is a surprise. A complete one
 * leaves the front to those that still miss pieces. Ties go to the one that starts earlier.
 */
export function lineShelf(playerLevel: number, ownedKeys: ReadonlySet<string>): LineSummary[] {
  const rank = ({ owned, total }: LineSummary) => (owned === 0 ? 2 : owned === total ? 1 : 0);
  const lines = STYLE_LINES.map((line) => summaryOf(line, ownedKeys)).sort((a, b) => a.firstLevel - b.firstLevel);
  const locked = lines.filter((summary) => isLineLocked(summary, playerLevel));
  const unlocked = lines.filter((summary) => !locked.includes(summary)).sort((a, b) => rank(a) - rank(b));
  return [...unlocked, ...locked.filter(({ firstLevel }) => firstLevel === locked[0].firstLevel)];
}

/** A collection unlocks with its first piece. Whoever already has one of its pieces keeps it open. */
export const isLineLocked = ({ firstLevel, owned }: LineSummary, playerLevel: number): boolean => firstLevel > playerLevel && owned === 0;

export function summaryOf(line: StyleLine, ownedKeys: ReadonlySet<string>): LineSummary {
  const pieces = [...furnitureOf(line.key), ...surfacesOf(line.key)];
  return {
    line,
    total: pieces.length,
    owned: pieces.filter(({ key }) => ownedKeys.has(key)).length,
    firstLevel: Math.min(...pieces.map(({ unlockLevel }) => unlockLevel)),
  };
}

/** A collection unlocked with this level, or got a set of pieces; what a new player starts with is not news. */
export const hasLineNewsAt = (level: number): boolean =>
  level > 1 &&
  (unlocksBetween(level - 1, level).lines.length > 0 || STYLE_LINES.some((line) => summaryOf(line, new Set()).firstLevel === level));
