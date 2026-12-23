import { describe, expect, it } from "vitest";
import { EVENT_COLLECTIONS, FURNITURE, SURFACES } from "@/modules/catalog";
import type { ShopSection } from "../../interaction/overlay";
import { lastDayOf } from "./event-dates";
import { eventGroup, groupOf, SECTION_GROUPS, sectionToOpen } from "./sections";

const NO_NEWS: ReadonlySet<ShopSection> = new Set();
const remodel = groupOf("door");

describe("shop sections", () => {
  it("has one place for every kind of piece on sale", () => {
    const sections = SECTION_GROUPS.flatMap((group) => group.sections.map(({ key }) => key));
    expect(new Set(sections).size).toBe(sections.length);
    for (const { kind } of [...FURNITURE, ...SURFACES]) expect(sections).toContain(kind);
  });

  it("opens a group on what the mission asks for, then on the news, then on its first tab", () => {
    expect(sectionToOpen(remodel, "expansion", new Set<ShopSection>(["door"])).key).toBe("expansion");
    expect(sectionToOpen(remodel, "chair", new Set<ShopSection>(["door"])).key).toBe("door");
    expect(sectionToOpen(remodel, null, NO_NEWS).key).toBe("floor");
  });

  it("has an entry for an event only while it lasts, and only for who can already buy from it", () => {
    const christmas = EVENT_COLLECTIONS.find(({ key }) => key === "natal")!;
    const start = Date.parse(christmas.startsAt);
    const end = Date.parse(christmas.endsAt);
    expect(eventGroup(30, start)).toMatchObject({ label: "Natal", note: "Faltam 15 dias", sections: [{ key: "event:natal" }] });
    expect(eventGroup(1, start)).toBeUndefined();
    expect(eventGroup(30, start - 1)).toBeUndefined();
    expect(eventGroup(30, end)).toBeUndefined();
    expect(groupOf("event:natal")).toBe(SECTION_GROUPS[0]);
    expect(lastDayOf(christmas)).toBe("6 de janeiro");
  });
});
