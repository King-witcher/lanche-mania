import { describe, expect, it } from "vitest";
import type { Release } from "@/modules/catalog";
import { unseenReleases } from "./unseen-releases";

const release = (version: number): Release => ({ version, date: "2026-12-23", title: `Versão ${version}`, notes: [] });
const RELEASES = [release(3), release(2), release(1)];
const versions = (seen: number | null, level: number) => unseenReleases(RELEASES, seen, level).map(({ version }) => version);

describe("unseen releases", () => {
  it("are all since the last one seen, newest first", () => {
    expect(versions(1, 10)).toEqual([3, 2]);
    expect(versions(3, 10)).toEqual([]);
  });

  it("are only the latest in a browser that never showed any", () => {
    expect(versions(null, 10)).toEqual([3]);
  });

  it("are none for who has just arrived", () => {
    expect(versions(null, 1)).toEqual([]);
  });

  it("still reach a level 1 player who was here before", () => {
    expect(versions(2, 1)).toEqual([3]);
  });

  it("are none before the first release", () => {
    expect(unseenReleases([], null, 10)).toEqual([]);
  });
});
