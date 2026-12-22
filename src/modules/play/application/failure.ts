import { isDomainError } from "@/shared/kernel";
import { messageFor, PlayError } from "./messages";

export type Failure = { ok: false; code: string; error: string };

/** A broken rule in pt-BR; anything else is logged and becomes a generic text. `where` only goes to the log. */
export function failure(error: unknown, where: string): Failure {
  const code = isDomainError(error) ? error.code : PlayError.unexpected;
  if (!isDomainError(error)) console.error(`[play] unexpected error ${where}`, error);
  return { ok: false, code, error: messageFor(code) };
}
