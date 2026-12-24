import { servingsOnCounters } from "../servings";
import type { GameSnapshot } from "../snapshot";
import { nextMove } from "./arrange";
import type { BotAction } from "./bot-action";
import { cookNext } from "./cook-next";
import { floorPlan } from "./floor-plan";
import { investNext, plannedSeats } from "./invest";

type Habit = (snapshot: GameSnapshot) => Iterable<BotAction>;

/** Only with food: opening with none would close again at the first customer (GDD §6) and restart the warm-up. */
const openUp: Habit = ({ dining, kitchen }) =>
  !dining.opening.isOpen && servingsOnCounters(kitchen) > 0 ? [{ type: "open" }] : [];

const claimMissions: Habit = ({ progress, challenges }) =>
  progress.missions.some(({ completed, claimed }) => completed && !claimed) || challenges.some(({ completed }) => completed)
    ? [{ type: "claim_missions" }] : [];

const stampCard: Habit = ({ loyalty }) => (loyalty.canStamp ? [{ type: "stamp_card" }] : []);

/** It does not answer, but whoever writes to it can go on writing. */
const readMail: Habit = ({ letters }) => letters.filter(({ isRead }) => !isRead).map(({ id }) => ({ type: "read_letter", letterId: id }));

const arrangeRoom: Habit = (snapshot) => {
  const move = nextMove(snapshot.cafe, floorPlan(snapshot.cafe.size, plannedSeats(snapshot)));
  return move ? [{ type: "move", ...move }] : [];
};

/** In order of importance: money to collect, food, and only then the room (already tidy when something is bought). */
const HABITS: readonly Habit[] = [openUp, claimMissions, stampCard, cookNext, readMail, arrangeRoom, investNext];

/** Tells one action from another, details included. */
export const actionId = (action: BotAction): string => JSON.stringify(action);

/**
 * The single best thing the bot can do now, or null when it only has to wait.
 * Pure: the same snapshot always gives the same answer. `refused` (see `actionId`)
 * is what the game already turned down: the next best thing is done instead.
 */
export function nextAction(snapshot: GameSnapshot, refused: ReadonlySet<string> = new Set()): BotAction | null {
  for (const habit of HABITS) {
    for (const action of habit(snapshot)) if (!refused.has(actionId(action))) return action;
  }
  return null;
}
