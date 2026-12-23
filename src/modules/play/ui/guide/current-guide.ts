import { findMission, MISSIONS, type Mission, type RecipeKey } from "@/modules/catalog";
import type { MissionView } from "@/modules/progression/client";
import type { GameSnapshot } from "../../application/snapshot";
import type { ShopSection } from "../interaction/overlay";
import type { NextStep } from "./guide-types";
import { missionShopSection, nextStep } from "./next-step";

/** Up to this mission the screen points at things; after it, only the card guides (and the pantry button blinks, which is new by then). */
const LAST_POINTING_MISSION = "segundo_balcao";

export type Guide = {
  /** The one mission the card explains and the screen points at. */
  mission: Mission;
  view: MissionView;
  step: NextStep;
  /** Other missions in progress. */
  others: MissionView[];
  /** Completed missions waiting for the claim. */
  claimable: MissionView[];
  /** Whether balloons and blinking buttons point at the target. */
  pointing: boolean;
  wantedRecipeKey?: RecipeKey;
  wantedShopSection: ShopSection | null;
};

type Candidate = { mission: Mission; view: MissionView; step: NextStep };

/**
 * What the player should do now; null once the lessons are over, when the missions panel takes over and only a
 * mission that teaches something new (`guided`) brings the card back. With several
 * missions in progress it follows the first one that has something to do: the
 * one that only waits for customers must not hide the next lesson.
 */
export function currentGuide(snapshot: GameSnapshot, nowMs: number): Guide | null {
  const candidates = snapshot.progress.missions.flatMap((view): Candidate[] => {
    const mission = findMission(view.key);
    return mission && (snapshot.progress.learning || mission.guided) ? [{ mission, view, step: nextStep(mission, snapshot, nowMs) }] : [];
  });
  const inProgress = candidates.filter(({ view }) => !view.completed);
  const focus = inProgress.find(({ step }) => step.target) ?? inProgress[0] ?? candidates[0];
  if (!focus) return null;

  const others = inProgress.filter((candidate) => candidate !== focus);
  const isEarly = MISSIONS.indexOf(focus.mission) <= MISSIONS.findIndex((m) => m.key === LAST_POINTING_MISSION);
  const { target } = focus.step;
  // The menu and the shop highlight what any mission wants, the one in focus first.
  const goals = [focus, ...others].filter(({ view }) => !view.completed).map(({ mission }) => mission.goal);
  return {
    ...focus,
    others: others.map(({ view }) => view),
    claimable: candidates.filter(({ view }) => view.completed).map(({ view }) => view),
    pointing: isEarly || (target?.kind === "panel" && target.panel === "pantry"),
    wantedRecipeKey: goals.flatMap((goal) => (goal.type === "cook_recipe" && goal.recipeKey ? [goal.recipeKey] : []))[0],
    wantedShopSection: goals.map((goal) => missionShopSection(goal, snapshot.cafe)).find(Boolean) ?? null,
  };
}
