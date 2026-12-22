/**
 * Error raised when a game/business rule is violated (e.g. "stove is busy").
 *
 * Use cases throw it; the delivery layer (server actions) catches it and
 * turns `code` into a user-facing pt-BR message. Throwing inside a
 * transaction also guarantees a rollback.
 *
 * Codes are namespaced by module: `<module>.<snake_case_reason>`.
 */
export class DomainError extends Error {
  constructor(
    readonly code: string,
    message?: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(message ?? code);
    this.name = "DomainError";
  }
}

export function isDomainError(error: unknown): error is DomainError {
  return error instanceof DomainError;
}

/** Guard helper: throws a DomainError when the condition is false. */
export function ensure(
  condition: unknown,
  code: string,
  details?: Record<string, unknown>,
): asserts condition {
  if (!condition) throw new DomainError(code, undefined, details);
}
