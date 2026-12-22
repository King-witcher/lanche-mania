/** Client-safe API of the dining hall: view types, pure rules, messages, components. */
export type { DiningView, WaiterView } from "./application/views";
export type { DiningErrorCode } from "./domain/errors";
export { customersPerHour, type HallCapacity } from "./domain/rules";
export { messages } from "./ui/messages";
export { ReputationBadge } from "./ui/ReputationBadge";
