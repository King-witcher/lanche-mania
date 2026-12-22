import { describe, expect, it } from "vitest";
import { ensureValidAmount } from "./amount";

describe("ensureValidAmount", () => {
  it("accepts zero and positive integers", () => {
    expect(() => ensureValidAmount(0)).not.toThrow();
    expect(() => ensureValidAmount(150)).not.toThrow();
  });

  it.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])("rejects %s", (amount) => {
    expect(() => ensureValidAmount(amount)).toThrow("economy.invalid_amount");
  });
});
