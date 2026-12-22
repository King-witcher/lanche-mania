import { ensure } from "@/shared/kernel";

export const DISPLAY_NAME_MAX_LENGTH = 30;

/** Collapses whitespace; an empty name falls back to the username. */
export function normalizeDisplayName(raw: string | undefined, username: string): string {
  const displayName = (raw ?? "").trim().replace(/\s+/g, " ");
  if (displayName === "") return username;
  ensure(displayName.length <= DISPLAY_NAME_MAX_LENGTH, "identity.display_name_too_long");
  return displayName;
}
