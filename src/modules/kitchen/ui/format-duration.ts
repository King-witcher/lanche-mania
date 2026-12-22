import { DAY, HOUR, MINUTE, SECOND } from "@/shared/kernel";

const UNITS = [
  { ms: DAY, label: "d" },
  { ms: HOUR, label: "h" },
  { ms: MINUTE, label: "min" },
  { ms: SECOND, label: "s" },
] as const;

/**
 * pt-BR short duration with at most the two most significant units:
 * "1 d 3 h", "2 h 15 min", "2 h", "45 s". Rounds up to the second so a
 * countdown never shows "0 s" while time is still left.
 */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.ceil(Math.max(0, ms) / SECOND);
  if (totalSeconds === 0) return "0 s";

  let rest = totalSeconds * SECOND;
  const amounts = UNITS.map((unit) => {
    const amount = Math.floor(rest / unit.ms);
    rest -= amount * unit.ms;
    return { amount, label: unit.label };
  });
  const first = amounts.findIndex((part) => part.amount > 0);
  return amounts
    .slice(first, first + 2)
    .filter((part) => part.amount > 0)
    .map((part) => `${part.amount} ${part.label}`)
    .join(" ");
}
