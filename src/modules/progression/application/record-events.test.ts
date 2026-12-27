import { expect, it } from "vitest";
import { MISSIONS } from "@/modules/catalog";
import type { MissionRecord } from "../domain/advance-path";
import type { EventTally } from "../domain/tallies";
import type { ProgressionDeps } from "./ports";
import { recordEvents } from "./record-events";

const NOW = new Date("2027-03-10T15:00:00Z");
const FACTS = { level: 2, expansionTier: 0, seats: 4, dishesOnCounters: 1, comfortLevel: 0, stars: 1, furnitureKeys: [] };

/** A player who claimed everything before `key`; `saved` is what the database would have. */
function playerAt(key: string, tallies: EventTally[]) {
  const before = MISSIONS.slice(
    0,
    MISSIONS.findIndex((mission) => mission.key === key),
  );
  const saved = new Map<string, MissionRecord>(
    before.map(({ key: missionKey }) => [missionKey, { missionKey, progress: 1, completedAt: NOW, claimedAt: NOW }]),
  );
  let totals = tallies;
  const deps = {
    missions: {
      listTallies: async () => totals,
      addTallies: async (_: string, added: EventTally[]) => {
        totals = [...totals, ...added];
      },
      list: async () => [...saved.values()],
      save: async (_: string, missions: MissionRecord[]) => {
        for (const mission of missions) saved.set(mission.missionKey, mission);
      },
    },
    challenges: { listOpen: async () => [] },
  } as unknown as ProgressionDeps;
  return { deps, unclaimed: () => [...saved.values()].filter(({ claimedAt }) => !claimedAt) };
}

it("a missão que abre já concluída abre a próxima, até sobrarem só as que faltam fazer", async () => {
  const { deps, unclaimed } = playerAt("segundo_balcao", [
    { eventType: "decor_placed", subject: "", total: 3 },
    { eventType: "recipe_cooked", subject: "misto_quente", total: 1 },
  ]);
  const { completedMissionKeys } = await recordEvents(deps, {
    playerId: "ana",
    events: [
      { type: "furniture_bought", kind: "counter", count: 1 },
      { type: "customers_served", count: 12 },
    ],
    facts: FACTS,
    now: NOW,
  });

  expect(completedMissionKeys).toEqual(["segundo_balcao", "ambiente_agradavel", "para_render"]);
  // O nível 3 fecha a fila: as missões depois dele esperam.
  expect(unclaimed()).toEqual([
    { missionKey: "segundo_balcao", progress: 1, completedAt: NOW, claimedAt: null },
    { missionKey: "ambiente_agradavel", progress: 1, completedAt: NOW, claimedAt: null },
    { missionKey: "tem_para_todo_gosto", progress: 1, completedAt: null, claimedAt: null },
    { missionKey: "para_render", progress: 1, completedAt: NOW, claimedAt: null },
    { missionKey: "freguesia_da_rua", progress: 12, completedAt: null, claimedAt: null },
    { missionKey: "nivel_tres", progress: 2, completedAt: null, claimedAt: null },
  ]);
});
