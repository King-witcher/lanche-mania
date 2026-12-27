import { completeSets, type RoomPieces } from "@/modules/cafe/client";
import { findFurniture, setsWith, type DecorSet } from "@/modules/catalog";

export type SetLine = {
  key: string;
  text: string;
  /** For a piece already in the room: only the set it completed, or what it goes with. */
  short: string;
  complete: boolean;
};

/** The sets a piece is part of: which other pieces they take, and that a complete one is worth one more piece (GDD §6). */
export function setLines(furnitureKey: string, room: Pick<RoomPieces, "items">): SetLine[] {
  const inRoom = completeSets(room);
  return setsWith(furnitureKey).map((set) => {
    const complete = inRoom.includes(set);
    const others = othersIn(set, furnitureKey);
    const title = complete ? set.name : `${set.name}, com ${others}`;
    return { key: set.key, text: `${title}: vale mais um enfeite`, short: complete ? set.name : `Combina com ${others}`, complete };
  });
}

const othersIn = ({ pieces }: DecorSet, furnitureKey: string): string =>
  pieces
    .filter((key) => key !== furnitureKey)
    .map((key) => findFurniture(key)?.name)
    .join(" e ");
