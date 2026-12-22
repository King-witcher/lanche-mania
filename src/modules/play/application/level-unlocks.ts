/** What levels unlock, read from the catalog. Pure: used by the level-up dialog and the XP card. */
import {
  EXPANSIONS,
  FURNITURE,
  maxWaitersForLevel,
  RECIPES,
  STYLE_LINES,
  SURFACES,
  type Expansion,
  type Furniture,
  type Recipe,
  type StyleLine,
  type Surface,
} from "@/modules/catalog";

export type ShopItem = Furniture | Surface;

/** A set of matching pieces that arrives together. */
export type LineUnlock = { line: StyleLine; items: ShopItem[] };

export type LevelUnlocks = {
  recipes: Recipe[];
  /** Lines that got a whole set of pieces: each set is one novelty, not a dozen. */
  lines: LineUnlock[];
  /** The other pieces of the shop: furniture, floors, walls and doors. */
  items: ShopItem[];
  expansions: Expansion[];
  waiterSlots: number;
};

/** From this many pieces of a line at the same level on, they are a set. */
const MIN_SET = 3;

/** Everything unlocked after level `from`, up to and including `to`. The newest comes first. */
export function unlocksBetween(from: number, to: number): LevelUnlocks {
  const unlocked = <T extends { unlockLevel: number }>(entries: readonly T[]): T[] =>
    entries.filter((e) => e.unlockLevel > from && e.unlockLevel <= to).sort((a, b) => b.unlockLevel - a.unlockLevel);
  const pieces = unlocked<ShopItem>([...FURNITURE, ...SURFACES]);
  const setOf = (piece: ShopItem) => pieces.filter((p) => p.line === piece.line && p.unlockLevel === piece.unlockLevel);
  const inSets = new Set(pieces.filter((piece) => setOf(piece).length >= MIN_SET));
  return {
    recipes: unlocked(RECIPES),
    lines: STYLE_LINES.flatMap((line) => {
      const items = pieces.filter((piece) => piece.line === line.key && inSets.has(piece));
      return items.length > 0 ? [{ line, items }] : [];
    }),
    items: pieces.filter((piece) => !inSets.has(piece)),
    expansions: unlocked(EXPANSIONS),
    waiterSlots: maxWaitersForLevel(to) - maxWaitersForLevel(from),
  };
}

/** Everything reaching `level` unlocks, as names. */
export function levelUnlockNames(level: number): string[] {
  const { recipes, lines, items, expansions, waiterSlots } = unlocksBetween(level - 1, level);
  return [
    ...recipes.map((recipe) => recipe.name),
    ...lines.map(({ line, items: set }) => `${line.name} (${set.length} peças)`),
    ...items.map((item) => item.name),
    ...(waiterSlots > 0 ? ["+1 vaga de garçom"] : []),
    ...(expansions.length > 0 ? ["uma ampliação"] : []),
  ];
}
