import { describe, expect, it } from "vitest";
import { BEST_LOYALTY_CARD, loyaltyReward, STAMPS_PER_CARD } from "@/modules/catalog";
import { canStamp, currentCard, stampPlace, stampsKept, withReward } from "./loyalty";

// Brasília is UTC-3: 07:00Z is 4 am there, when the day turns.
const at = (iso: string) => new Date(iso);
const stampedAt = (iso: string) => ({ lastStampedAt: at(iso) });

describe("canStamp", () => {
  it("allows the first stamp ever", () => {
    expect(canStamp({ lastStampedAt: null }, at("2026-12-22T21:00:00Z"))).toBe(true);
  });

  it("turns the day at 4 am in Brasília, not at midnight", () => {
    const evening = stampedAt("2026-12-22T23:00:00Z");
    expect(canStamp(evening, at("2026-12-23T06:59:59Z"))).toBe(false);
    expect(canStamp(evening, at("2026-12-23T07:00:00Z"))).toBe(true);
  });

  it("gives a single stamp after many days away", () => {
    expect(canStamp(stampedAt("2026-12-01T12:00:00Z"), at("2026-12-22T12:00:00Z"))).toBe(true);
    expect(canStamp(stampedAt("2026-12-22T12:00:00Z"), at("2026-12-22T12:00:01Z"))).toBe(false);
  });
});

describe("stampsKept", () => {
  const lastStampedAt = at("2026-12-22T23:00:00Z");

  it("forgives one missed day, until 4 am of the one after it", () => {
    expect(stampsKept({ stamps: 5, lastStampedAt }, at("2026-12-25T06:59:59Z"))).toBe(5);
    expect(stampsKept({ stamps: 5, lastStampedAt }, at("2026-12-25T07:00:00Z"))).toBe(0);
  });

  it("starts the same card again after a longer absence, never an earlier one", () => {
    const late = at("2026-12-30T12:00:00Z");
    expect(stampsKept({ stamps: 2 * STAMPS_PER_CARD + 5, lastStampedAt }, late)).toBe(2 * STAMPS_PER_CARD);
    expect(stampsKept({ stamps: STAMPS_PER_CARD, lastStampedAt }, late)).toBe(STAMPS_PER_CARD);
    expect(stampsKept({ stamps: 0, lastStampedAt: null }, late)).toBe(0);
  });
});

describe("cards", () => {
  it("starts the next card after the last stamp of one", () => {
    expect(stampPlace(1)).toEqual({ card: 1, stamp: 1 });
    expect(stampPlace(STAMPS_PER_CARD)).toEqual({ card: 1, stamp: STAMPS_PER_CARD });
    expect(stampPlace(STAMPS_PER_CARD + 1)).toEqual({ card: 2, stamp: 1 });
  });

  it("keeps a finished card in sight until the next day", () => {
    expect(currentCard({ stamps: 0, canStamp: true })).toEqual({ card: 1, filled: 0 });
    expect(currentCard({ stamps: 3, canStamp: false })).toEqual({ card: 1, filled: 3 });
    expect(currentCard({ stamps: STAMPS_PER_CARD, canStamp: false })).toEqual({ card: 1, filled: STAMPS_PER_CARD });
    expect(currentCard({ stamps: STAMPS_PER_CARD, canStamp: true })).toEqual({ card: 2, filled: 0 });
  });

  it("pays more each day, with most Diamonds at the end", () => {
    const card = Array.from({ length: STAMPS_PER_CARD }, (_, i) => loyaltyReward({ card: 1, stamp: i + 1, level: 12 }));
    expect(card.map(({ coins }) => coins)).toEqual([2_250, 2_550, 2_850, 3_150, 3_450, 3_750, 12_000]);
    expect(card.map(({ premium }) => premium)).toEqual([0, 0, 1, 0, 1, 2, 5]);
  });

  it("forgets what the last card paid when a new one starts", () => {
    const [old, today] = [
      { coins: 10, premium: 0 },
      { coins: 20, premium: 1 },
    ];
    expect(withReward([old], 2, today)).toEqual([old, today]);
    expect(withReward([old, old], 1, today)).toEqual([today]);
  });

  it("pays more coins on each card, then settles, and always the same Diamonds", () => {
    const wholeCard = (card: number) => Array.from({ length: STAMPS_PER_CARD }, (_, i) => loyaltyReward({ card, stamp: i + 1, level: 10 }));
    const totals = [1, 2, 3, 4, 5, 6, 50].map((card) => ({
      coins: wholeCard(card).reduce((sum, r) => sum + r.coins, 0),
      premium: wholeCard(card).reduce((sum, r) => sum + r.premium, 0),
    }));
    expect(totals[0]).toEqual({ coins: 25_000, premium: 9 });
    for (let i = 1; i < BEST_LOYALTY_CARD; i++) {
      expect(totals[i].coins).toBeGreaterThan(totals[i - 1].coins);
      expect(totals[i].premium).toBe(9);
    }
    expect(totals[5]).toEqual(totals[4]);
    expect(totals[6]).toEqual(totals[4]);
  });
});
