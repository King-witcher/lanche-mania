import { DAY, HOUR, MINUTE } from "@/shared/kernel";

/** The time zone of the device when missing: only the tests choose one. */
type Zone = { timeZone?: string };

const dayNumber = (ms: number, zone: Zone) => Date.parse(new Intl.DateTimeFormat("en-CA", zone).format(ms)) / DAY;

function dayText(ms: number, nowMs: number, zone: Zone): string {
  const days = dayNumber(ms, zone) - dayNumber(nowMs, zone);
  if (days <= 0) return "hoje";
  if (days === 1) return "amanhã";
  return new Intl.DateTimeFormat("pt-BR", { weekday: "long", ...zone }).format(ms).replace("-feira", "");
}

function clockOf(ms: number, zone: Zone): { hour: number; text: string } {
  const parts = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", ...zone }).formatToParts(ms);
  const read = (type: "hour" | "minute") => parts.find((part) => part.type === type)?.value ?? "00";
  const hour = Number(read("hour"));
  return { hour, text: read("minute") === "00" ? `${hour}h` : `${hour}h${read("minute")}` };
}

/** "hoje às 18h40", "amanhã à 1h", "terça às 9h". */
export function whenText(ms: number, nowMs: number, zone: Zone = {}): string {
  const { hour, text } = clockOf(ms, zone);
  return `${dayText(ms, nowMs, zone)} ${hour === 1 ? "à" : "às"} ${text}`;
}

/** An estimate, to the half hour before: "~18h30", "amanhã, ~9h". */
export function aboutWhenText(ms: number, nowMs: number, zone: Zone = {}): string {
  if (ms - nowMs < HOUR) return "menos de 1 h";
  const rounded = Math.floor(ms / (30 * MINUTE)) * 30 * MINUTE;
  const day = dayText(rounded, nowMs, zone);
  const { text } = clockOf(rounded, zone);
  return day === "hoje" ? `até ~${text}` : `até ${day}, ~${text}`;
}
