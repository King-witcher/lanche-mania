/** Client-safe API of the dining hall: view types, pure rules, messages, components. */
export type { DiningView, WaiterView } from "./application/views";
export type { DiningErrorCode } from "./domain/errors";
export {
  customersPerHour,
  DECOR_BONUS_PER_POINT,
  hallBreakdown,
  MAX_DECOR_BONUS,
  SEATS_PER_WAITER,
  seatsForWaiters,
  type HallBreakdown,
  type HallCapacity,
} from "./domain/rules";
export { REPUTATION_PER_STAR } from "./domain/reputation";
export { formatStars } from "./ui/format-stars";
export { messages } from "./ui/messages";
export { ReputationBadge } from "./ui/ReputationBadge";
