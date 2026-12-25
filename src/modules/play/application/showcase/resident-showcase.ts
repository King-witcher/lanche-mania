import type { Resident } from "@/modules/catalog";
import { ownerSpot } from "../neighbors/owner-spot";
import { residentKitchen, residentReputation } from "../residents/resident-day";
import { residentRoom } from "../residents/resident-views";
import { type CafeShowcase, dishesOf } from "./cafe-showcase";

/** A resident's café, shown like any other player's. */
export function residentShowcase(resident: Resident, now: Date): CafeShowcase {
  const { size, floorKey, wallKey, doorKey, items } = residentRoom(resident);
  const kitchen = residentKitchen(resident, items, now.getTime());
  return {
    owner: {
      username: resident.key,
      displayName: resident.ownerName,
      avatarKey: resident.avatarKey,
      cafeName: resident.cafeName,
    },
    level: resident.level,
    reputation: residentReputation(kitchen),
    room: { size, floorKey, wallKey, doorKey, items },
    ownerCell: ownerSpot({ size, items }, resident.key),
    dishes: dishesOf(kitchen),
  };
}
