import { findMission, MISSIONS, type Mission, type RecipeKey } from "@/modules/catalog";
import type { MissionView } from "@/modules/progression/client";
import type { GameSnapshot } from "../../application/snapshot";
import type { ShopSection } from "../interaction/overlay";
import type { NextStep } from "./guide-types";
import { missionShopSection, nextStep } from "./next-step";

/** Up to this mission the screen points at things; after it, only the card guides. */
const LAST_POINTING_MISSION = "segundo_balcao";

export type Guide = {
  mission: Mission;
  view: MissionView;
  step: NextStep;
  /** Whether balloons and blinking buttons point at the target. */
  pointing: boolean;
  wantedRecipeKey?: RecipeKey;
  wantedShopSection: ShopSection | null;
};

/** The mission the player is on and what to do about it; null when the path is over. */
export function currentGuide(snapshot: GameSnapshot, nowMs: number): Guide | null {
  const { missions } = snapshot.progress;
  // Players from before the single path may have several open: a finished one comes first.
  const view = missions.find((m) => m.completed) ?? missions[0];
  const mission = view && findMission(view.key);
  if (!mission) return null;

  const { goal } = mission;
  const active = !view.completed;
  return {
    mission,
    view,
    step: nextStep(mission, snapshot, nowMs),
    pointing: MISSIONS.indexOf(mission) <= MISSIONS.findIndex((m) => m.key === LAST_POINTING_MISSION),
    wantedRecipeKey: active && goal.type === "cook_recipe" ? goal.recipeKey : undefined,
    wantedShopSection: active ? missionShopSection(goal, snapshot.cafe) : null,
  };
}
