import { formatDuration } from "@/modules/kitchen/client";

/** "em 2 h 15 min" until a refill moment; "em instantes" once it has passed (next sync brings it). */
export function refillText(refillAt: number | null, nowMs: number): string {
  if (refillAt === null || refillAt <= nowMs) return "em instantes";
  return `em ${formatDuration(refillAt - nowMs)}`;
}
