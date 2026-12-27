import type { Cell, RoomView } from "@/modules/cafe/client";
import type { KitchenView } from "@/modules/kitchen/client";
import type { PlayerView } from "../contracts/snapshot";

/** What anyone with the link sees of a café, even without an account: nothing here may be private. */
export type CafeShowcase = {
  owner: Pick<PlayerView, "username" | "displayName" | "avatarKey" | "cafeName">;
  level: number;
  reputation: number;
  room: Pick<RoomView, "size" | "floorKey" | "wallKey" | "doorKey" | "items">;
  /** Where the owner stands (`ownerSpot`). */
  ownerCell: Cell | null;
  /** What is on each counter that has food. */
  dishes: { counterId: string; recipeKey: string }[];
};

export function dishesOf({ counters }: Pick<KitchenView, "counters">): CafeShowcase["dishes"] {
  return counters.flatMap(({ id, recipeKey, servings }) => (recipeKey && servings > 0 ? [{ counterId: id, recipeKey }] : []));
}
