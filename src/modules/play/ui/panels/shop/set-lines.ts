import { completeSets, type RoomPieces } from "@/modules/cafe/client";
import { findFurniture, setsWith, type DecorSet } from "@/modules/catalog";

export type SetLine = { key: string; text: string; complete: boolean };

/** The sets a piece is part of: which other pieces they take and what they add. */
export function setLines(furnitureKey: string, room: Pick<RoomPieces, "items">): SetLine[] {
  const complete = completeSets(room);
  return setsWith(furnitureKey).map((set) => ({
    key: set.key,
    text: complete.includes(set) ? `${set.name}: +${set.points}` : `${set.name}, com ${othersIn(set, furnitureKey)}: +${set.points}`,
    complete: complete.includes(set),
  }));
}

const othersIn = ({ pieces }: DecorSet, furnitureKey: string): string =>
  pieces
    .filter((key) => key !== furnitureKey)
    .map((key) => findFurniture(key)?.name)
    .join(" e ");
