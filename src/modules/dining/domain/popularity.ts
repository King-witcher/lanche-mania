import { findComfort } from "@/modules/catalog";
import { starBonus } from "./reputation";

/**
 * How much people talk about the café (docs/GDD.md §6). Three things add to it,
 * and each asks something else of the player: the rating asks for a varied
 * menu, the looks for a cared for room, the comfort for coins.
 */
export type PopularitySources = {
  reputation: number;
  /** Looks of the room: always a whole number. */
  decorPoints: number;
  /** How comfortable the house is: a level of `COMFORT_LEVELS`, or 0 for none. */
  comfortLevel: number;
};

/** Never below 1: a poor rating takes nothing. */
export const starFactor = (reputation: number): number => 1 + starBonus(reputation);
/** 10 points of looks are 1% more. */
export const decorFactor = (decorPoints: number): number => 1 + decorPoints / 1_000;
export const comfortFactor = (comfortLevel: number): number => 1 + (findComfort(comfortLevel)?.bonus ?? 0);

/** 1 for a bare café that serves a single dish. */
export function popularity({ reputation, decorPoints, comfortLevel }: PopularitySources): number {
  return starFactor(reputation) * decorFactor(decorPoints) * comfortFactor(comfortLevel);
}

/**
 * The popularity split in two equal parts: this many times the customers come,
 * and each one leaves this many times the coins and the XP of the dish, which
 * is the tip. So it is also worth it for who sells everything they cook.
 */
export const tipFactor = (sources: PopularitySources): number => Math.sqrt(popularity(sources));
