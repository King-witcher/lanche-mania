/** Client-safe API of the dining hall: view types, pure rules, messages, components. */
export type { DiningView, WaiterView } from "./application/views";
export type { DiningErrorCode } from "./domain/errors";
export {
  CUSTOMERS_PER_SEAT_PER_HOUR,
  customersPerHour,
  DECOR_BONUS_PER_POINT,
  hallBreakdown,
  MAX_DECOR_BONUS,
  REPUTATION_FLOOR_FACTOR,
  REPUTATION_GAIN_SERVED,
  REPUTATION_LOSS_MISSED,
  WAITER_CAPACITY_PER_HOUR,
  type HallBreakdown,
  type HallCapacity,
} from "./domain/rules";
export { messages } from "./ui/messages";
export { ReputationBadge } from "./ui/ReputationBadge";
