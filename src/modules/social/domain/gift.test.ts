import { GIFT_EVERY_MS, GIFT_SAME_NEIGHBOR_MS, KEEPSAKES, TROPHIES } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { assertMayGive, giftWait, requireKeepsake, type SentGift } from "./gift";

const NOW = 1_800_000_000_000;
const gift = (recipientId: string, agoMs: number, isOpened = true): SentGift => ({ recipientId, sentAt: NOW - agoMs, isOpened });

describe("giftWait", () => {
  it("lets a first present go to anybody", () => {
    expect(giftWait([], "ana", NOW)).toBeNull();
  });

  it("holds every present for a while after the last one, whoever got it", () => {
    expect(giftWait([gift("bia", 1_000)], "ana", NOW)).toEqual({ because: "too_soon", until: NOW - 1_000 + GIFT_EVERY_MS });
    expect(giftWait([gift("bia", GIFT_EVERY_MS)], "ana", NOW)).toBeNull();
  });

  it("holds the same neighbor for longer than the others", () => {
    const sent = [gift("ana", GIFT_EVERY_MS)];
    expect(giftWait(sent, "ana", NOW)).toEqual({ because: "same_neighbor", until: NOW - GIFT_EVERY_MS + GIFT_SAME_NEIGHBOR_MS });
    expect(giftWait(sent, "bia", NOW)).toBeNull();
    expect(giftWait([gift("ana", GIFT_SAME_NEIGHBOR_MS)], "ana", NOW)).toBeNull();
  });

  it("never piles presents up in a mailbox nobody opens, however long it takes", () => {
    const sent = [gift("ana", 10 * GIFT_SAME_NEIGHBOR_MS, false)];
    expect(giftWait(sent, "ana", NOW)).toEqual({ because: "still_wrapped" });
    expect(() => assertMayGive(sent, "ana", NOW)).toThrow("social.gift_still_wrapped");
    expect(giftWait(sent, "bia", NOW)).toBeNull();
  });
});

describe("requireKeepsake", () => {
  it("never lets anything from the shop be given", () => {
    expect(() => requireKeepsake("vaso_planta", 99)).toThrow("social.not_a_gift");
    expect(() => requireKeepsake("nada", 99)).toThrow("social.not_a_gift");
  });

  it("never lets a trophy be given by a player", () => {
    for (const { key } of TROPHIES) expect(() => requireKeepsake(key, 99), key).toThrow("social.not_a_gift");
  });

  it("asks whoever gives for the level of the piece", () => {
    const { key, unlockLevel } = KEEPSAKES[KEEPSAKES.length - 1];
    expect(() => requireKeepsake(key, unlockLevel - 1)).toThrow("social.gift_locked");
    expect(requireKeepsake(key, unlockLevel).key).toBe(key);
  });
});
