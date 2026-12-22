import { ensure } from "@/shared/kernel";

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20;

const USERNAME_PATTERN = /^[a-z0-9_]+$/;

/** Trims and lowercases, then enforces 3–20 chars of a-z, 0-9 and "_". */
export function normalizeUsername(raw: string): string {
  const username = raw.trim().toLowerCase();
  ensure(
    username.length >= USERNAME_MIN_LENGTH && username.length <= USERNAME_MAX_LENGTH,
    "identity.username_length",
  );
  ensure(USERNAME_PATTERN.test(username), "identity.username_characters");
  return username;
}
