import { DomainError } from "@/shared/kernel";

/**
 * Amounts are whole, non-negative numbers of a currency. Zero is allowed
 * and means "no change" (e.g. a free item), so callers need no special case.
 */
export function ensureValidAmount(amount: number): void {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new DomainError("economy.invalid_amount", undefined, { amount });
  }
}
