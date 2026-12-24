import {
  HELPS_PER_NEIGHBOR,
  type HelpReward,
  hostServingXp,
  messHelpReward,
  NEIGHBOR_WINDOW_MS,
  neighborAppetite,
  neighborOrderLimit,
  RATING_WINDOW_MS,
  RATINGS_PER_NEIGHBOR,
  stoveHelpReward,
  visitorServingXp,
} from "@/modules/catalog";
import { ensure } from "@/shared/kernel";
import { SocialError } from "./errors";
import type { HelpKind } from "./neighbor-action";

/**
 * Limits of what a visitor may do at neighbors' cafés (GDD §12). Rolling
 * windows: only records newer than `now - windowMs` count, and each one "comes
 * back" when it leaves the window.
 */
export type OrderRecord = { servings: number; at: Date };

export type Allowance = { max: number; left: number; refillAt: Date | null };

/** Orders newer than this still count. */
export const ordersSince = (now: Date): Date => startOf(NEIGHBOR_WINDOW_MS, now);
/** Helps and ratings newer than this may still count: each one is checked against its own window. */
export const favorsSince = (now: Date): Date => startOf(Math.max(NEIGHBOR_WINDOW_MS, RATING_WINDOW_MS), now);

const startOf = (windowMs: number, now: Date) => new Date(now.getTime() - windowMs);

/** Earliest moment some of the used allowance comes back. */
function refillAt(times: Date[], windowMs: number): Date | null {
  if (times.length === 0) return null;
  const oldest = Math.min(...times.map((t) => t.getTime()));
  return new Date(oldest + windowMs);
}

/** Servings the visitor may still eat at neighbors (all of them together). */
export function appetiteAllowance(level: number, orders: readonly OrderRecord[], now: Date): Allowance {
  const recent = orders.filter((o) => o.at > ordersSince(now));
  const max = neighborAppetite(level);
  const used = recent.reduce((sum, o) => sum + o.servings, 0);
  return { max, left: Math.max(0, max - used), refillAt: refillAt(recent.map((o) => o.at), NEIGHBOR_WINDOW_MS) };
}

/** Helps the visitor may still give one host. */
export function helpAllowance(helpTimes: readonly Date[], now: Date): Allowance {
  return timesAllowance(HELPS_PER_NEIGHBOR, NEIGHBOR_WINDOW_MS, helpTimes, now);
}

/** Five-star ratings the visitor may still give one host. */
export function ratingAllowance(ratingTimes: readonly Date[], now: Date): Allowance {
  return timesAllowance(RATINGS_PER_NEIGHBOR, RATING_WINDOW_MS, ratingTimes, now);
}

function timesAllowance(max: number, windowMs: number, times: readonly Date[], now: Date): Allowance {
  const recent = times.filter((at) => at > startOf(windowMs, now));
  return { max, left: Math.max(0, max - recent.length), refillAt: refillAt(recent, windowMs) };
}

/** Where there is nothing to help with and nobody to rate. */
export const NO_ALLOWANCE: Allowance = { max: 0, left: 0, refillAt: null };

export type OrderPlan = { servings: number; coins: number; visitorXp: number; hostXp: number };

export type OrderRequest = {
  servings: number;
  pricePerServing: number;
  servingsOnCounter: number;
  visitorLevel: number;
  hostLevel: number;
};

/**
 * The visitor pays the host's menu price; each side earns XP per serving by
 * their own level, whatever the dish. Appetite caps both sides, so two players
 * cannot farm each other's XP; at most half of the counter, so the host's
 * customers still find food.
 */
export function planOrder(
  { servings, pricePerServing, servingsOnCounter, visitorLevel, hostLevel }: OrderRequest,
  appetite: Allowance,
): OrderPlan {
  ensure(Number.isInteger(servings) && servings > 0, SocialError.invalidServings);
  ensure(servings <= neighborOrderLimit(servingsOnCounter), SocialError.counterShare, { servingsOnCounter });
  ensure(appetite.left > 0, SocialError.appetiteExhausted, { refillAt: appetite.refillAt?.getTime() });
  ensure(servings <= appetite.left, SocialError.appetiteExceeded, { left: appetite.left });
  return {
    servings,
    coins: servings * pricePerServing,
    visitorXp: servings * visitorServingXp(visitorLevel),
    hostXp: servings * hostServingXp(hostLevel),
  };
}

/** A player is never their own neighbor. */
export function assertNeighbors(visitorId: string, hostId: string | null): void {
  ensure(visitorId !== hostId, SocialError.ownCafe);
}

/** Validates the help limit and says what the helper earns. */
export function planHelp(kind: HelpKind, level: number, helps: Allowance): HelpReward {
  ensure(helps.left > 0, SocialError.helpLimit, { refillAt: helps.refillAt?.getTime() });
  return kind === "help_mess" ? messHelpReward(level) : stoveHelpReward(level);
}
