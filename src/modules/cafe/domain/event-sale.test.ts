import { EVENT_COLLECTIONS } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { ensureEventOpen } from "./event-sale";

const [{ startsAt, endsAt, furniture, surfaces }] = EVENT_COLLECTIONS;
const start = new Date(startsAt);
const end = new Date(endsAt);

describe("ensureEventOpen", () => {
  it("sells the piece of an event only while it lasts", () => {
    for (const piece of [...furniture, ...surfaces]) {
      expect(() => ensureEventOpen(piece, start)).not.toThrow();
      expect(() => ensureEventOpen(piece, new Date(start.getTime() - 1))).toThrow();
      expect(() => ensureEventOpen(piece, end)).toThrow();
    }
  });

  it("never stops a piece that is always on sale", () => {
    expect(() => ensureEventOpen({ key: "vaso_planta" }, end)).not.toThrow();
  });
});
