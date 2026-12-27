import { describe, expect, it } from "vitest";
import { residentsArrived } from "./resident-arrivals";

const at = (level: number) => ({ level });
const RESIDENTS = [at(50), at(10), at(26), at(38)];
const levelsFor = (playerLevel: number) => residentsArrived(RESIDENTS, playerLevel, 2).map(({ level }) => level);

describe("residentsArrived", () => {
  it("starts with two, and brings another when the player reaches the level of one", () => {
    expect(levelsFor(1)).toEqual([10, 26]);
    expect(levelsFor(9)).toEqual([10, 26]);
    expect(levelsFor(10)).toEqual([10, 26, 38]);
    expect(levelsFor(26)).toEqual([10, 26, 38, 50]);
  });

  it("keeps everybody once there is no one else to come", () => {
    expect(levelsFor(99)).toEqual([10, 26, 38, 50]);
  });
});
