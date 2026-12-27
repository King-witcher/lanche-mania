import { findResident } from "@/modules/catalog";
import type { Db } from "@/shared/db";
import { createPlayContext } from "../pipeline/context";
import { ownerSpot } from "../../domain/owner-spot";
import { type CafeShowcase, dishesOf } from "./cafe-showcase";
import { residentShowcase } from "./resident-showcase";

/**
 * The café as it was last saved: nobody is waiting for the exact number of
 * servings, so unlike a visit it neither simulates the hall nor locks anything.
 * Null when no such player has a café.
 */
export async function loadShowcase(db: Db, username: string, now: Date): Promise<CafeShowcase | null> {
  const resident = findResident(username);
  if (resident) return residentShowcase(resident, now);

  const { identity, progression, cafe, kitchen, dining } = createPlayContext(db, "", now);
  const user = await identity.findUserByUsername(username);
  if (!user) return null;
  const [progress] = await progression.listLevels([user.id]);
  if (!progress) return null; // never opened the game: no café yet

  const [{ name, size, floorKey, wallKey, doorKey, items }, kitchenView, { reputation }] = await Promise.all([
    cafe.getRoomView(user.id),
    kitchen.getKitchenView(user.id),
    dining.getDiningView(user.id),
  ]);
  return {
    owner: { username: user.username, displayName: user.displayName, avatarKey: user.avatarKey, cafeName: name },
    level: progress.level,
    reputation,
    room: { size, floorKey, wallKey, doorKey, items },
    ownerCell: ownerSpot({ size, items }, user.id),
    dishes: dishesOf(kitchenView),
  };
}
