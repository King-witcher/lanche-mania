import { LINES_PER_SPEAKER } from "@/modules/social/client";
import { readingMs } from "./chat";

/** What one player said and is still over their head. */
export type PlayerLine = { id: string; text: string; arrivedAt: number; leftMs: number };

/** Whoever touched the game this shortly before the words came is still looking at it. */
const STILL_HERE_MS = 5_000;

/** What a player says stays longer than small talk: whoever it is for may be looking elsewhere. */
const playersReadingMs = (text: string) => 2_500 + readingMs(text);

/** On top of what they said before, never in its place. With too many, the oldest leaves. */
export function addLine(lines: readonly PlayerLine[], { id, text }: Pick<PlayerLine, "id" | "text">, nowMs: number): PlayerLine[] {
  return [...lines, { id, text, arrivedAt: nowMs, leftMs: playersReadingMs(text) }].slice(-LINES_PER_SPEAKER);
}

/**
 * One line is read at a time, the oldest first, and only from when there is a
 * sign that somebody is here to read it. `read` is the one that has just ended.
 */
export function readLines(
  lines: readonly PlayerLine[],
  deltaMs: number,
  lastInputAt: number,
): { lines: readonly PlayerLine[]; read: PlayerLine | null } {
  const [oldest, ...others] = lines;
  if (!oldest || lastInputAt < oldest.arrivedAt - STILL_HERE_MS) return { lines, read: null };
  const leftMs = oldest.leftMs - deltaMs;
  return leftMs > 0 ? { lines: [{ ...oldest, leftMs }, ...others], read: null } : { lines: others, read: oldest };
}
