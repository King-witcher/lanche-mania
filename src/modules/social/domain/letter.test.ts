import { describe, expect, it } from "vitest";
import { assertMailboxTakes, assertMaySend, LETTER_MAX_LENGTH, LETTERS_PER_DAY, MAX_UNREAD_PER_SENDER, normalizeLetter } from "./letter";

describe("normalizeLetter", () => {
  it("keeps the lines, but not the blank space around them", () => {
    expect(normalizeLetter("  Oi,  Ana! \r\n\n\n\n Adorei a coxinha.\n")).toBe("Oi, Ana!\n\nAdorei a coxinha.");
  });

  it("refuses a blank letter", () => {
    expect(() => normalizeLetter(" \n ")).toThrow("social.letter_empty");
  });

  it("counts an emoji as one letter", () => {
    expect(normalizeLetter("🍰".repeat(LETTER_MAX_LENGTH))).toHaveLength(2 * LETTER_MAX_LENGTH);
    expect(() => normalizeLetter("a".repeat(LETTER_MAX_LENGTH + 1))).toThrow("social.letter_too_long");
  });
});

it("holds a few unread letters of each sender", () => {
  expect(() => assertMailboxTakes(MAX_UNREAD_PER_SENDER - 1)).not.toThrow();
  expect(() => assertMailboxTakes(MAX_UNREAD_PER_SENDER)).toThrow("social.mailbox_full");
});

it("stops who sends too many letters in a day", () => {
  expect(() => assertMaySend(LETTERS_PER_DAY - 1)).not.toThrow();
  expect(() => assertMaySend(LETTERS_PER_DAY)).toThrow("social.letter_limit");
});
