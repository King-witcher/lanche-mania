import { ensure } from "@/shared/kernel";

export const CAFE_NAME_MAX_LENGTH = 30;

/** Collapses whitespace. Empty means no name: null. */
export function normalizeCafeName(raw: string): string | null {
  const name = raw.trim().replace(/\s+/g, " ");
  // Counted like Postgres does: an emoji is one character.
  ensure([...name].length <= CAFE_NAME_MAX_LENGTH, "cafe.name_too_long");
  return name || null;
}
