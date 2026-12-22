import { ensure } from "@/shared/kernel";

// Home LAN game: a short minimum is enough. The cap keeps scrypt work bounded.
export const PASSWORD_MIN_LENGTH = 6;
export const PASSWORD_MAX_LENGTH = 200;

export function ensureAcceptablePassword(password: string): void {
  ensure(password.length >= PASSWORD_MIN_LENGTH, "identity.password_too_short");
  ensure(password.length <= PASSWORD_MAX_LENGTH, "identity.password_too_long");
}
