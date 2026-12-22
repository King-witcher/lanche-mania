import { MISSION_SLOTS, MISSIONS } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { missionsToOpen, type PathRecord } from "./mission-path";
import { missionUnlockLevel } from "./mission-requirements";

const AT = new Date(0);
const inProgress = (missionKey: string): PathRecord => ({ missionKey, completedAt: null, claimedAt: null });
const completed = (missionKey: string): PathRecord => ({ missionKey, completedAt: AT, claimedAt: null });
const claimed = (missionKey: string): PathRecord => ({ missionKey, completedAt: AT, claimedAt: AT });

const claimedBefore = (key: string) => MISSIONS.slice(0, MISSIONS.findIndex((m) => m.key === key)).map((m) => claimed(m.key));
const opened = (records: PathRecord[], level: number) => missionsToOpen(records, level).map((m) => m.key);

describe("missionsToOpen", () => {
  it("keeps the first mission alone until its reward is claimed", () => {
    expect(opened([], 1)).toEqual(["primeiro_cafe"]);
    expect(opened([inProgress("primeiro_cafe")], 1)).toEqual([]);
    expect(opened([completed("primeiro_cafe")], 1)).toEqual([]);
    expect(opened([claimed("primeiro_cafe")], 1)).toEqual(["primeiros_clientes", "mais_lugares", "fornada"]);
  });

  it("replaces a finished mission before the claim", () => {
    const records = [...claimedBefore("ambiente_agradavel"), completed("ambiente_agradavel"), inProgress("para_render"), inProgress("freguesia_da_rua")];
    expect(opened(records, 2)).toEqual(["nivel_tres"]);
  });

  it("waits at a mission the level does not allow yet", () => {
    // Hiring needs level 3, and nothing after it comes first.
    expect(opened(claimedBefore("nivel_tres"), 2)).toEqual(["nivel_tres"]);
    expect(opened(claimedBefore("nivel_tres"), 3)).toEqual(["nivel_tres", "reforco_na_equipe", "mesas_completas"]);
  });

  it("opens the next mission even if locked when there is no other", () => {
    expect(opened(claimedBefore("ambiente_agradavel"), 1)).toEqual(["ambiente_agradavel"]);
  });

  it("goes back for a mission added to the catalog, once there is a free slot", () => {
    const others = ["mais_lugares", "fornada", "ambiente_agradavel"];
    expect(opened([claimed("primeiro_cafe"), ...others.map(inProgress)], 2)).toEqual([]);
    expect(opened([claimed("primeiro_cafe"), completed(others[0]), ...others.slice(1).map(inProgress)], 2)).toEqual(["primeiros_clientes"]);
  });

  it("always leaves something to do until the end, never more than the slots", () => {
    const records: PathRecord[] = [];
    let level = 1;
    while (records.length < MISSIONS.length || records.some((r) => !r.completedAt)) {
      records.push(...missionsToOpen(records, level).map((m) => inProgress(m.key)));
      const open = records.filter((r) => !r.completedAt);
      expect(open.length).toBeGreaterThan(0);
      expect(open.length).toBeLessThanOrEqual(MISSION_SLOTS);

      const { goal } = MISSIONS.find((m) => m.key === open[0].missionKey)!;
      level = Math.max(level, missionUnlockLevel(goal), goal.type === "reach_level" ? goal.level : 1);
      Object.assign(open[0], { completedAt: AT, claimedAt: AT });
    }
    expect(missionsToOpen(records, level)).toEqual([]);
  });
});
