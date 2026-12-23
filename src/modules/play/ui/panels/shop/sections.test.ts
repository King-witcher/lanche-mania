import { describe, expect, it } from "vitest";
import { FURNITURE, SURFACES } from "@/modules/catalog";
import type { ShopSection } from "../../interaction/overlay";
import { groupOf, SECTION_GROUPS, sectionToOpen } from "./sections";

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
});
