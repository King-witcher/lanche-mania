import type { DecorGroup } from "@/modules/cafe/client";

/** What the pieces of each group are called in a sentence. A room has a single floor, wall and door. */
export const DECOR_NOUNS: Readonly<Record<DecorGroup, { article: string; noun: string }>> = {
  decor: { article: "os", noun: "enfeites" },
  chair: { article: "as", noun: "cadeiras" },
  table: { article: "as", noun: "mesas" },
  counter: { article: "os", noun: "balcões" },
  stove: { article: "os", noun: "fogões" },
  floor: { article: "o", noun: "piso" },
  wall: { article: "a", noun: "parede" },
  door: { article: "a", noun: "porta" },
};
