import { DECOR_GROUPS, type RoomDecor } from "@/modules/cafe/client";
import { DECOR_NOUNS } from "../../decor-nouns";

/** With more kinds than this still plain, naming them all would only make a long list. */
const MAX_NAMED = 3;
const LIST = new Intl.ListFormat("pt-BR");

/** What the room still lacks to decorate all it can (GDD §6), in a few words; null once it lacks nothing. Pieces to buy are only the decor: how many chairs or stoves to have is up to the player. */
export function missingDecorText({ groups }: RoomDecor): string | null {
  const more = groups.decor.limit - groups.decor.pieces;
  const plain = DECOR_GROUPS.filter((group) => groups[group].plain > 0 && groups[group].pieces < groups[group].limit).map((group) => DECOR_NOUNS[group].noun);
  const toDo: string[] = [];
  if (more > 0) toDo.push(`pôr ${more} ${more === 1 ? "enfeite" : "enfeites"}`);
  if (plain.length > 0) toDo.push(`trocar ${plain.length > MAX_NAMED ? "as peças simples" : LIST.format(plain)}`);
  return toDo.length > 0 ? `Falta ${toDo.join(" e ")}.` : null;
}
