import { ensure } from "@/shared/kernel";

/** Without a `required` code (playing at home) anyone can sign up. */
export function ensureInvited(given: string, required: string | undefined): void {
  if (!required) return;
  ensure(given.trim() === required.trim(), "identity.invalid_invite");
}
