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
    expect(opened([claimed("primeiro_cafe")], 1)).toEqual(["fornada", "mais_lugares", "primeiros_clientes"]);
  });

  it("replaces a finished mission before the claim", () => {
    const records = [...claimedBefore("ambiente_agradavel"), completed("ambiente_agradavel"), inProgress("para_render"), inProgress("freguesia_da_rua")];
    expect(opened(records, 2)).toEqual(["tem_para_todo_gosto"]);
  });

  it("waits at a mission the level does not allow yet", () => {
    // Hiring needs level 3, and nothing after it comes first.
    expect(opened(claimedBefore("nivel_tres"), 2)).toEqual(["nivel_tres"]);
    expect(opened(claimedBefore("nivel_tres"), 3)).toEqual(["nivel_tres", "reforco_na_equipe", "mesas_completas"]);
  });

  it("opens the next mission even if locked when there is no other", () => {
    expect(opened(claimedBefore("segundo_balcao"), 1)).toEqual(["segundo_balcao"]);
  });

  it("goes back for a mission added to the catalog, once there is a free slot", () => {
    const others = ["mais_lugares", "primeiros_clientes", "segundo_balcao"];
    expect(opened([claimed("primeiro_cafe"), ...others.map(inProgress)], 2)).toEqual([]);
    expect(opened([claimed("primeiro_cafe"), completed(others[0]), ...others.slice(1).map(inProgress)], 2)).toEqual(["fornada"]);
  });

  it("opens a lesson as soon as the level allows, even with every slot taken", () => {
    const goals = ["cinco_estrelas", "cardapio_de_respeito", "dois_mil_clientes"].map(inProgress);
    const before = claimedBefore("cinco_estrelas").filter((r) => goals.every((g) => g.missionKey !== r.missionKey));
    const records = [...before, claimed("equipe_completa"), ...goals];
    expect(opened(records, 9)).toEqual([]);
    expect(opened(records, 10)).toEqual(["toque_de_tempero"]);
    // It takes no slot either: the next long goal still opens.
    expect(opened([...records.slice(0, -1), inProgress("toque_de_tempero")], 10)).toHaveLength(1);
  });

  it("always leaves something to do until the end, never more than the slots", () => {
    const records: PathRecord[] = [];
    let level = 1;
    while (records.length < MISSIONS.length || records.some((r) => !r.completedAt)) {
      records.push(...missionsToOpen(records, level).map((m) => inProgress(m.key)));
      const open = records.filter((r) => !r.completedAt);
      expect(open.length).toBeGreaterThan(0);
      const inSlots = open.filter((r) => !MISSIONS.find((m) => m.key === r.missionKey)!.guided);
      expect(inSlots.length).toBeLessThanOrEqual(MISSION_SLOTS);

      const { goal } = MISSIONS.find((m) => m.key === open[0].missionKey)!;
      level = Math.max(level, missionUnlockLevel(goal), goal.type === "reach_level" ? goal.level : 1);
      Object.assign(open[0], { completedAt: AT, claimedAt: AT });
    }
    expect(missionsToOpen(records, level)).toEqual([]);
  });
});
