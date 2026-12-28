import { findFurniture, findRecipe } from "@/modules/catalog";
import { actorUrls, artOf, PARKED_BIKE, waiterCharacter } from "./actor-art";
import { backdropArtUrls } from "./backdrop/backdrop-art";
import { doorStyleOf, paintOf } from "./cafe-styles";
import { messArtUrls } from "./mess-art";
import type { SceneSnapshot, SceneView } from "./types";

/** HUD icons the scene also draws (what a customer pays). */
export const UI_ICONS = { coin: "/ui/icon_coin.png", diamond: "/ui/icon_diamond.png", xp: "/ui/icon_xp.png" } as const;

/** On the ground of the next expansion: seen from straight above, pointing right. */
export const EXPANSION_ARROW = "/sprites/backdrop/seta_ampliar.webp";

/** On the sidewalk outside every café. */
export const MAILBOX_ART = { empty: "/sprites/mailbox/vazia.webp", withMail: "/sprites/mailbox/cheia.webp" } as const;

/** Over a customer who liked the food. */
export const HEART_ART = "/sprites/mood/coracao.webp";

/** In every café, whatever is in it. */
const ALWAYS = [...backdropArtUrls(), ...messArtUrls(), ...Object.values(UI_ICONS), ...Object.values(MAILBOX_ART), EXPANSION_ARROW, HEART_ART, PARKED_BIKE];

/**
 * The pictures this café needs before it can be drawn. The rest of the catalog, ten times
 * more, never makes the player wait. Customers and players are left out: each brings their own when they come (`ActorSprite`).
 */
export function sceneArt({ cafe, kitchen, dining, guests, people }: SceneSnapshot, ghost: SceneView["ghost"]): string[] {
  const pieces = new Set([...cafe.items.map(({ furnitureKey }) => furnitureKey), ...(ghost ? [ghost.furnitureKey] : [])]);
  const dishes = new Set([
    ...[...kitchen.stoves, ...kitchen.counters, ...guests].map(({ recipeKey }) => recipeKey),
    ...people.map(({ meal }) => meal?.recipeKey),
  ]);
  const door = doorStyleOf(cafe.doorKey).visual.sprite;
  return [
    ...ALWAYS,
    ...[...pieces].flatMap(furnitureUrls),
    ...[...dishes].flatMap((key) => (key && findRecipe(key)?.visual.sprite) || []),
    ...[paintOf("floor", cafe.floorKey), paintOf("wall", cafe.wallKey)].flatMap((paint) => paint?.visual.texture ?? []),
    door.leaf,
    door.frame,
    ...dining.waiters.flatMap(({ name }) => actorUrls(artOf(waiterCharacter(name)))),
  ];
}

/** Every side of it: turning a piece shows the other one right away. */
function furnitureUrls(key: string): string[] {
  const sprite = findFurniture(key)?.visual.sprite;
  return sprite ? [sprite.front, sprite.back ?? [], ...(sprite.blink ?? [])].flat() : [];
}
