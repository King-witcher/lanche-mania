import { describe, expect, it } from "vitest";
import { DAY, HOUR, MINUTE, SECOND } from "@/shared/kernel";
import { formatDuration } from "./format-duration";

describe("formatDuration", () => {
  it("shows the two most significant units in pt-BR", () => {
    expect(formatDuration(2 * HOUR + 15 * MINUTE + 10 * SECOND)).toBe("2 h 15 min");
    expect(formatDuration(45 * SECOND)).toBe("45 s");
    expect(formatDuration(2 * HOUR)).toBe("2 h");
    expect(formatDuration(DAY + 3 * HOUR)).toBe("1 d 3 h");
    expect(formatDuration(1)).toBe("1 s");
    expect(formatDuration(-5)).toBe("0 s");
  });
});
