import { findMission, MISSIONS, type Mission, type RecipeKey } from "@/modules/catalog";
import type { MissionView } from "@/modules/progression/client";
import type { GameSnapshot } from "../../application/snapshot";
import type { ShopSection } from "../interaction/overlay";
import { freeCounterStep } from "./free-counter";
import type { NextStep } from "./guide-types";
import { missionShopSection, nextStep } from "./next-step";
import { restock } from "./restock";
import { showsPanel, type TutorialStage } from "./tutorial";

/** Up to this mission the screen points at things; after it, only the card guides (and the pantry button blinks, which is new by then). */
const LAST_POINTING_MISSION = "terceiro_fogao";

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

/** Something the kitchen needs before the mission goes on: it takes the place of its step. */
type Detour = { step: NextStep; recipeKey?: RecipeKey };

/**
 * What the player should do now; null once the lessons are over, when the missions panel takes over and only a
 * mission that teaches something new (`guided`) brings the card back. With several
 * missions in progress it follows the first one that has something to do: the
 * one that only waits for customers must not hide the next lesson.
 * `stage`: what the tutorial still hides is not asked for.
 */
export function currentGuide(snapshot: GameSnapshot, nowMs: number, stage: TutorialStage = "free"): Guide | null {
  const candidates = snapshot.progress.missions.flatMap((view): Candidate[] => {
    const mission = findMission(view.key);
    return mission && (snapshot.progress.learning || mission.guided) ? [{ mission, view, step: nextStep(mission, snapshot, nowMs) }] : [];
  });
  const inProgress = candidates.filter(({ view }) => !view.completed);
  const { chosen = candidates[0], detour } = chooseFocus(inProgress, snapshot, nowMs, stage);
  if (!chosen) return null;
  const focus = detour ? { ...chosen, step: detour.step } : chosen;

  const others = inProgress.filter((candidate) => candidate !== chosen);
  const isEarly = MISSIONS.indexOf(focus.mission) <= MISSIONS.findIndex((m) => m.key === LAST_POINTING_MISSION);
  const { target } = focus.step;
  // The menu and the shop highlight what any mission wants, the one in focus first.
  const goals = [focus, ...others].filter(({ view }) => !view.completed).map(({ mission }) => mission.goal);
  return {
    ...focus,
    others: others.map(({ view }) => view),
    claimable: candidates.filter(({ view }) => view.completed).map(({ view }) => view),
    pointing: isEarly || (target?.kind === "panel" && target.panel === "pantry"),
    wantedRecipeKey:
      detour?.recipeKey ?? goals.flatMap((goal) => (goal.type === "cook_recipe" && goal.recipeKey ? [goal.recipeKey] : []))[0],
    wantedShopSection:
      target?.kind === "shop" ? target.section : (goals.map((goal) => missionShopSection(goal, snapshot.cafe)).find(Boolean) ?? null),
  };
}

/**
 * The mission to follow. A dish with no counter to go to comes first: it holds a stove that every lesson of the kitchen
 * needs. When all missions only wait, it keeps the counters full. How
 * to close comes last: nobody should be shown the way out with an idle stove and little food.
 */
function chooseFocus(
  inProgress: readonly Candidate[],
  snapshot: GameSnapshot,
  nowMs: number,
  stage: TutorialStage,
): { chosen?: Candidate; detour?: Detour } {
  const offered = inProgress.filter(({ step }) => step.target?.kind !== "shop" || showsPanel(stage, "shop"));
  const isAboutLeaving = ({ mission }: Candidate) => mission.goal.type === "schedule_closing";
  const counterStep = snapshot.progress.learning && showsPanel(stage, "shop") ? freeCounterStep(snapshot, nowMs) : null;
  const aboutCounters = offered.find(({ mission: { goal } }) => goal.type === "buy_furniture" && goal.kind === "counter");
  if (counterStep && offered.length > 0) return { chosen: aboutCounters ?? offered[0], detour: { step: counterStep } };

  const lesson = offered.find((candidate) => candidate.step.target && !isAboutLeaving(candidate));
  if (lesson) return { chosen: lesson };

  // The very first coffee is a lesson of its own.
  const refill = snapshot.progress.learning && stage !== "coffee" ? restock(snapshot, nowMs) : null;
  if (refill && offered.length > 0) return { chosen: offered[0], detour: refill };

  const firstCustomer = stage === "welcome" ? offered.find(({ mission }) => mission.goal.type === "serve_customers") : undefined;
  return { chosen: offered.find(({ step }) => step.target) ?? firstCustomer ?? offered[0] ?? inProgress[0] };
}
