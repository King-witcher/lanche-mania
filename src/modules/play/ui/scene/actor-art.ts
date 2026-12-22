export type ActorPoses = {
  idle: string;
  /** One picture per step; `idle` is shown between them. */
  walk: readonly [string, string];
  /** Only for who sits (customers). */
  sit?: string;
};

/**
 * `front` looks to the bottom-left of the screen, `back` to the top-right;
 * mirroring covers the other two. Every picture of a character has the same
 * size, with the feet at the bottom center.
 */
export type ActorArt = { front: ActorPoses; back: ActorPoses };

function posesOf(character: string, view: "frente" | "costas", sits: boolean): ActorPoses {
  const url = (pose: string) => `/sprites/actors/${character}/${view}${pose}.png`;
  return { idle: url(""), walk: [url("_passo_1"), url("_passo_2")], sit: sits ? url("_sentado") : undefined };
}

function artOf(character: string, { sits }: { sits: boolean }): ActorArt {
  return { front: posesOf(character, "frente", sits), back: posesOf(character, "costas", sits) };
}

const CUSTOMER_COUNT = 12;
const CUSTOMERS = Array.from({ length: CUSTOMER_COUNT }, (_, i) => artOf(`cliente_${i + 1}`, { sits: true }));

export const ACTOR_ART = { customers: CUSTOMERS, waiter: artOf("garcom", { sits: false }) };

/** Always the same look for the same person (a neighbor's id, for example). */
export function customerArtFor(id: string): ActorArt {
  let sum = 0;
  for (const char of id) sum += char.charCodeAt(0);
  return CUSTOMERS[sum % CUSTOMERS.length];
}

export function actorArtUrls(): string[] {
  return [...ACTOR_ART.customers, ACTOR_ART.waiter]
    .flatMap((art) => [art.front, art.back])
    .flatMap((poses) => [poses.idle, ...poses.walk, poses.sit ?? []].flat());
}
