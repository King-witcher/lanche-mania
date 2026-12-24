import { describe, expect, it } from "vitest";
import { shortNumber } from "./short-number";

describe("shortNumber", () => {
  it("shortens from a million on, never rounding up", () => {
    expect([999_999, 1_000_000, 1_259_999, 12_345_678].map(shortNumber)).toEqual(["999.999", "1 mi", "1,25 mi", "12,34 mi"]);
  });
});
