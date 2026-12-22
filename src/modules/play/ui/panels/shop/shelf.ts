type ShelfItem = { key: string; unlockLevel: number };

/**
 * What a section of the shop shows: the unlocked pieces and a peek at the next
 * level that brings something new to *that section*. Many levels bring nothing
 * to most sections, so the peek does not stop at the player's next level.
 * What the player already owns stays, whatever its level is now.
 */
export function shopShelf<T extends ShelfItem>(items: readonly T[], playerLevel: number, ownedKeys: readonly string[] = []): T[] {
  const isAvailable = (item: T) => item.unlockLevel <= playerLevel || ownedKeys.includes(item.key);
  const nextLevel = Math.min(...items.filter((item) => !isAvailable(item)).map((item) => item.unlockLevel));
  return items.filter((item) => isAvailable(item) || item.unlockLevel === nextLevel);
}
