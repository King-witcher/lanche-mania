import { ownsSurfaceInSomeColor } from "@/modules/cafe/client";
import { COMFORT_LEVELS, EXPANSIONS, FURNITURE, levelForWaiters, SUPPLIES, SURFACES, XP_BOOST_PACKS } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/contracts/snapshot";
import type { ShopSection } from "../../interaction/overlay";
import { hasLineNewsAt } from "./line-shelf";
import { isNewAt } from "./shop-card";

type ShopState = Pick<GameSnapshot, "progress" | "cafe" | "dining">;

/** Sections with something the current level unlocked (styles already bought do not count). */
export function sectionsWithNews({ progress: { level }, cafe, dining }: ShopState): ReadonlySet<ShopSection> {
  const surfaces = SURFACES.filter((s) => !ownsSurfaceInSomeColor(s.key, cafe.ownedSurfaceKeys));
  const fresh = [...FURNITURE, ...surfaces].filter((item) => isNewAt(level, item.unlockLevel));
  const news = new Set<ShopSection>(fresh.map((item) => item.kind));
  for (const supply of SUPPLIES) if (isNewAt(level, supply.unlockLevel)) news.add(supply.kind);
  if (hasLineNewsAt(level)) news.add("lines");
  if (levelForWaiters(dining.waiters.length + 1) === level) news.add("staff");
  if (EXPANSIONS.some((e) => e.tier === cafe.tier + 1 && isNewAt(level, e.unlockLevel))) news.add("expansion");
  if (COMFORT_LEVELS.some((c) => c.level === cafe.comfortLevel + 1 && isNewAt(level, c.unlockLevel))) news.add("comfort");
  if (XP_BOOST_PACKS.some((pack) => isNewAt(level, pack.unlockLevel))) news.add("xp_boost");
  return news;
}

/**
 * Sections already opened at a level, as one remembered text: "18 chair,comfort".
 * What was seen at another level says nothing about the news of this one.
 */
export function seenSectionsAt(level: number, remembered: string | null): readonly string[] {
  const [seenLevel, sections = ""] = (remembered ?? "").split(" ");
  return Number(seenLevel) === level ? sections.split(",").filter(Boolean) : [];
}

export const rememberSeen = (level: number, sections: readonly string[]): string => `${level} ${sections.join(",")}`;
