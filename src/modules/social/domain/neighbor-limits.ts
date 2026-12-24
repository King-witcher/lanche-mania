import {
  HELPS_PER_NEIGHBOR,
  NEIGHBOR_WINDOW_MS,
  neighborAppetite,
  neighborHelpReward,
  neighborOrderLimit,
  RATINGS_PER_NEIGHBOR,
  XP_PER_NEIGHBOR_SERVING,
} from "@/modules/catalog";
import { ensure } from "@/shared/kernel";
import { SocialError } from "./errors";

/**
 * Limits of what a visitor may do at neighbors' cafés (GDD §12). Rolling
 * window: only records newer than `now - NEIGHBOR_WINDOW_MS` count, and each
 * one "comes back" when it leaves the window.
 */
export type OrderRecord = { servings: number; at: Date };

export type Allowance = { max: number; left: number; refillAt: Date | null };

export function windowStart(now: Date): Date {
  return new Date(now.getTime() - NEIGHBOR_WINDOW_MS);
}

const inWindow = (at: Date, now: Date) => at.getTime() > windowStart(now).getTime();

/** Earliest moment some of the used allowance comes back. */
function refillAt(times: Date[]): Date | null {
  if (times.length === 0) return null;
  const oldest = Math.min(...times.map((t) => t.getTime()));
  return new Date(oldest + NEIGHBOR_WINDOW_MS);
}

/** Servings the visitor may still eat at neighbors (all of them together). */
export function appetiteAllowance(level: number, orders: readonly OrderRecord[], now: Date): Allowance {
  const recent = orders.filter((o) => inWindow(o.at, now));
  const max = neighborAppetite(level);
  const used = recent.reduce((sum, o) => sum + o.servings, 0);
  return { max, left: Math.max(0, max - used), refillAt: refillAt(recent.map((o) => o.at)) };
}

/** Helps the visitor may still give one host. */
export function helpAllowance(helpTimes: readonly Date[], now: Date): Allowance {
  return timesAllowance(HELPS_PER_NEIGHBOR, helpTimes, now);
}

/** Five-star ratings the visitor may still give one host. */
export function ratingAllowance(ratingTimes: readonly Date[], now: Date): Allowance {
  return timesAllowance(RATINGS_PER_NEIGHBOR, ratingTimes, now);
}

function timesAllowance(max: number, times: readonly Date[], now: Date): Allowance {
  const recent = times.filter((at) => inWindow(at, now));
  return { max, left: Math.max(0, max - recent.length), refillAt: refillAt(recent) };
}

export type OrderPlan = { servings: number; coins: number; visitorXp: number; hostXp: number };

/**
 * The visitor pays the host's menu price; both earn the same XP per
 * serving, whatever the dish. Appetite caps both sides, so two players cannot farm
 * each other's XP; at most half of the counter, so the host's customers
 * still find food.
 */
export function planOrder(
  servings: number,
  pricePerServing: number,
  servingsOnCounter: number,
  appetite: Allowance,
): OrderPlan {
  ensure(Number.isInteger(servings) && servings > 0, SocialError.invalidServings);
  ensure(servings <= neighborOrderLimit(servingsOnCounter), SocialError.counterShare, { servingsOnCounter });
  ensure(appetite.left > 0, SocialError.appetiteExhausted, { refillAt: appetite.refillAt?.getTime() });
  ensure(servings <= appetite.left, SocialError.appetiteExceeded, { left: appetite.left });
  return {
    servings,
    coins: servings * pricePerServing,
    visitorXp: servings * XP_PER_NEIGHBOR_SERVING,
    hostXp: servings * XP_PER_NEIGHBOR_SERVING,
  };
}

/** A player is never their own neighbor. */
export function assertNeighbors(visitorId: string, hostId: string): void {
  ensure(visitorId !== hostId, SocialError.ownCafe);
}

/** Validates the help limit and says what the helper earns. */
export function planHelp(level: number, helps: Allowance): { coins: number; xp: number } {
  ensure(helps.left > 0, SocialError.helpLimit, { refillAt: helps.refillAt?.getTime() });
  return neighborHelpReward(level);
}
