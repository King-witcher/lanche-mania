import { CUSTOMERS, findCustomer, findWaiter, WAITERS, type Character } from "@/modules/catalog";

export type ActorPoses = {
  idle: string;
  /** One picture per step; `idle` is shown between them. */
  walk: readonly [string, string];
  /** Only for who sits (customers). */
  sit?: string;
  /** Only for who comes by bike: one picture per half turn of the pedals. */
  ride?: readonly [string, string];
};

/**
 * `front` looks to the bottom-left of the screen, `back` to the top-right;
 * mirroring covers the other two. Every picture of a character has the same
 * size, with the feet at the bottom center.
 */
export type ActorArt = { front: ActorPoses; back: ActorPoses };

/** Where the soles are in every picture, as a share of its height. */
export const SOLES = 0.96;

/** The bicycle alone, parked, drawn like the front view of who rides it. */
export const PARKED_BIKE = "/sprites/actors/bicicleta/parada.png";

function posesOf({ key, role }: Character, view: "frente" | "costas"): ActorPoses {
  const url = (pose: string) => `/sprites/actors/${key}/${key}_${view}${pose}.png`;
  return { idle: url(""), walk: [url("_passo_1"), url("_passo_2")], sit: role === "customer" ? url("_sentado") : undefined };
}

export function artOf(character: Character): ActorArt {
  const { key, travels } = character;
  const front = posesOf(character, "frente");
  // The bike always goes the same way along the street, so it needs a single view.
  const pedal = (turn: number) => `/sprites/actors/${key}/${key}_frente_pedalando_${turn}.png`;
  return { front: travels === "bike" ? { ...front, ride: [pedal(1), pedal(2)] } : front, back: posesOf(character, "costas") };
}

/** A hired waiter only has a name; one missing from the cast borrows another's looks. */
export function waiterCharacter(name: string): Character {
  return findWaiter(name) ?? { ...WAITERS[0], name };
}

/** The character a player goes by. */
export const avatarArt = (avatarKey: string): ActorArt => artOf(findCustomer(avatarKey) ?? CUSTOMERS[0]);

export function actorArtUrls(): string[] {
  const poses = [...CUSTOMERS, ...WAITERS].map(artOf).flatMap((art) => [art.front, art.back]);
  return [PARKED_BIKE, ...poses.flatMap(({ idle, walk, sit, ride }) => [idle, ...walk, sit ?? [], ride ?? []].flat())];
}
