import { describe, expect, it } from "vitest";
import { SURFACES } from "@/modules/catalog";
import { snapshotWith } from "../../guide/snapshot-fixture";
import { rememberSeen, sectionsWithNews, seenSectionsAt } from "./shop-news";

describe("sections of the shop already seen", () => {
  it("count only for the level they were seen at", () => {
    const remembered = rememberSeen(18, ["chair", "event:natal"]);
    expect(seenSectionsAt(18, remembered)).toEqual(["chair", "event:natal"]);
    expect(seenSectionsAt(19, remembered)).toEqual([]);
    expect(seenSectionsAt(18, null)).toEqual([]);
  });
});

describe("sections with news", () => {
  it("say there is room for one more waiter only until they are hired", () => {
    const snapshot = snapshotWith({ level: 3 });
    const [first] = snapshot.dining.waiters;
    const withTeam = (count: number) => sectionsWithNews({ ...snapshot, dining: { ...snapshot.dining, waiters: Array(count).fill(first) } });
    expect(withTeam(1).has("staff")).toBe(true);
    expect(withTeam(2).has("staff")).toBe(false);
  });

  it("leave out a floor the player already has", () => {
    const floors = SURFACES.filter(({ kind }) => kind === "floor");
    const level = 5;
    const snapshot = snapshotWith({ level });
    const owned = floors.filter(({ unlockLevel }) => unlockLevel === level).map(({ key }) => key);
    expect(sectionsWithNews(snapshot).has("floor")).toBe(true);
    expect(sectionsWithNews({ ...snapshot, cafe: { ...snapshot.cafe, ownedSurfaceKeys: owned } }).has("floor")).toBe(false);
  });
});
