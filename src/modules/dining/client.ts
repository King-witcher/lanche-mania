/** Client-safe API of the dining hall: view types, pure rules, messages, components. */
export type { DiningView, WaiterView } from "./application/views";
export type { DiningErrorCode } from "./domain/errors";
export type { ClosingReason } from "./domain/simulate";
export {
  crowdAt,
  customersPerHour,
  decorFactor,
  GRAND_OPENING,
  hallBreakdown,
  SEATS_PER_WAITER,
  seatsForWaiters,
  stationsInUse,
  type HallBreakdown,
  type HallCapacity,
} from "./domain/rules";
export { FIRST_MOVEMENT, movementAt, WARM_UP_MS, type Opening } from "./domain/opening";
export { NO_STAR_VISIT, visitDueAtMs, type StarVisit } from "./domain/star-visit";
export { reputationFactor, reputationStars } from "./domain/reputation";
export { formatStars } from "./ui/format-stars";
export { messages } from "./ui/messages";
export { ReputationBadge } from "./ui/reputation-badge";
