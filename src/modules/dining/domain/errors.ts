/** Error codes thrown by the dining module (pt-BR texts live in ui/messages.ts). */
export const DiningError = {
  waiterLimit: "dining.waiter_limit",
  notInitialized: "dining.not_initialized",
  closed: "dining.closed",
} as const;

export type DiningErrorCode = (typeof DiningError)[keyof typeof DiningError];
