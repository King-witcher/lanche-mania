/** What levels unlock, read from the catalog. Pure: used by the level-up dialog and the shop. */
import {
  EXPANSIONS,
  FURNITURE,
  maxWaitersForLevel,
  RECIPES,
  STOVE_LEVELS,
  STYLE_LINES,
  SUPPLIES,
  SURFACES,
  type Expansion,
  type Furniture,
  type Recipe,
  type StyleLine,
  type Supply,
  type Surface,
  XP_BOOST_PACKS,
  type XpBoostPack,
} from "@/modules/catalog";

export type ShopItem = Furniture | Surface;

/** Matching pieces that arrive together, like a table and its chair. */
export type LineUnlock = { line: StyleLine; items: ShopItem[] };

export type LevelUnlocks = {
  recipes: Recipe[];
  /** Lines that got a set of pieces: each set is one novelty. */
  lines: LineUnlock[];
  /** The other pieces of the shop: furniture, floors, walls and doors. */
  items: ShopItem[];
  expansions: Expansion[];
  waiterSlots: number;
  /** Levels a stove can now be improved to. */
  stoveLevels: number[];
  /** Seasonings and potions. */
  supplies: Supply[];
  /** Packs of double XP now for sale. */
  xpBoosts: XpBoostPack[];
};

/** From this many pieces of a line at the same level on, they are a set. */
const MIN_SET = 2;

/** Everything unlocked after level `from`, up to and including `to`. The newest comes first. */
export function unlocksBetween(from: number, to: number): LevelUnlocks {
  const unlocked = <T extends { unlockLevel: number }>(entries: readonly T[]): T[] =>
    entries.filter((e) => e.unlockLevel > from && e.unlockLevel <= to).sort((a, b) => b.unlockLevel - a.unlockLevel);
  const pieces = unlocked<ShopItem>([...FURNITURE, ...SURFACES]);
  const setOf = (piece: ShopItem) => pieces.filter((p) => p.line !== null && p.line === piece.line && p.unlockLevel === piece.unlockLevel);
  const inSets = new Set(pieces.filter((piece) => setOf(piece).length >= MIN_SET));
  return {
    recipes: unlocked(RECIPES),
    lines: STYLE_LINES.flatMap((line) => {
      const items = pieces.filter((piece) => piece.line === line.key && inSets.has(piece));
      return items.length > 0 ? [{ line, items }] : [];
    }),
    items: pieces.filter((piece) => !inSets.has(piece)),
    expansions: unlocked(EXPANSIONS),
    supplies: unlocked(SUPPLIES),
    stoveLevels: Object.entries(STOVE_LEVELS).flatMap(([level, { unlockLevel }]) =>
      unlockLevel > from && unlockLevel <= to ? [Number(level)] : [],
    ),
    waiterSlots: maxWaitersForLevel(to) - maxWaitersForLevel(from),
    xpBoosts: unlocked(XP_BOOST_PACKS),
  };
}
