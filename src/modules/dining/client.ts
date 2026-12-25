/** Client-safe API of the dining hall: view types, pure rules, messages, components. */
export type { DiningView, WaiterView } from "./application/views";
export type { DiningErrorCode } from "./domain/errors";
export {
  crowdAt,
  customersPerHour,
  hallBreakdown,
  SEATS_PER_WAITER,
  seatsForWaiters,
  type HallBreakdown,
  type HallCapacity,
} from "./domain/rules";
export { NO_STAR_VISIT, visitDueAtMs, type StarVisit } from "./domain/star-visit";
export { hasHighRating, MAX_STARS, menuReputation, menuStars, reputationStars } from "./domain/reputation";
export { formatStars } from "./ui/format-stars";
export { messages } from "./ui/messages";
export { ReputationBadge } from "./ui/reputation-badge";
