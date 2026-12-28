import { describe, expect, it } from "vitest";
import { EVENT_COLLECTIONS, FURNITURE, SURFACES } from "@/modules/catalog";
import type { ShopSection } from "../../interaction/overlay";
import { lastDayOf } from "./event-dates";
import { eventGroup, groupOf, SECTION_GROUPS, sectionAtOpening, sectionToOpen } from "./sections";

const NO_NEWS: ReadonlySet<ShopSection> = new Set();
const improvements = groupOf("comfort");

describe("shop sections", () => {
  it("has one place for every kind of piece on sale", () => {
    const sections = SECTION_GROUPS.flatMap((group) => group.sections.map(({ key }) => key));
    expect(new Set(sections).size).toBe(sections.length);
    for (const { kind } of [...FURNITURE, ...SURFACES]) expect(sections).toContain(kind);
  });

  it("opens a group on what the mission asks for, then on the news, then on its first tab", () => {
    expect(sectionToOpen(improvements, "expansion", new Set<ShopSection>(["comfort"])).key).toBe("expansion");
    expect(sectionToOpen(improvements, "chair", new Set<ShopSection>(["comfort"])).key).toBe("comfort");
    expect(sectionToOpen(improvements, null, NO_NEWS).key).toBe("staff");
  });

  it("opens where the player asked, then on what is new, then where they were", () => {
    const news = new Set<ShopSection>(["floor"]);
    const opening = (visit: Parameters<typeof sectionAtOpening>[1]) => sectionAtOpening(SECTION_GROUPS, visit).key;
    expect(opening({ asked: "comfort", news, last: "chair" })).toBe("comfort");
    expect(opening({ news, last: "chair" })).toBe("floor");
    expect(opening({ news: NO_NEWS, last: "chair" })).toBe("chair");
    expect(opening({ news: NO_NEWS, last: null })).toBe("stove");
    // The event they were looking at is over.
    expect(opening({ news: NO_NEWS, last: "event:natal" })).toBe("stove");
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
