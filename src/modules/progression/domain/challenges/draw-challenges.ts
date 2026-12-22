import {
  CHALLENGE_EFFORT,
  CHALLENGES,
  DAILY_SIZES,
  findFurniture,
  findSurface,
  type ChallengeGoal,
  type ChallengeReward,
  type ChallengeSize,
  type ChallengeTemplate,
  type SpecialChallenge,
} from "@/modules/catalog";
import { goalsFor, type ChallengePlayer } from "./challenge-goals";
import { pickOne, type Random } from "./random";

/** A challenge ready to be given to a player: the reward is fixed here, like the goal. */
export type DrawnChallenge = {
  /** Catalog key, for the texts. */
  key: string;
  size: ChallengeSize;
  goal: ChallengeGoal;
  reward: { coins: number; premium: number };
};

/** What the player got lately, so the next ones are something else. */
export type RecentChallenge = { key: string; goal: ChallengeGoal };

/** The shop gives back half the price: a bonus this size never pays for buying and selling. */
const MAX_SHARE_OF_PRICE = 0.25;

/** One challenge of each size for today, all of different themes. */
export function drawDaily(player: ChallengePlayer, recent: readonly RecentChallenge[], random: Random): DrawnChallenge[] {
  const drawn: DrawnChallenge[] = [];
  const themes = new Set<string>();
  // The hard one first: it has the fewest themes to choose from.
  for (const size of [...DAILY_SIZES].reverse()) {
    const candidates = CHALLENGES.filter((c) => c.sizes.includes(size) && !themes.has(c.theme));
    const choice = drawFrom(candidates, size, player, [...recent, ...drawn], random);
    if (!choice) continue;
    themes.add(choice.template.theme);
    drawn.unshift(choice.challenge);
  }
  return drawn;
}

/** The next goal with a deadline, and how many days it lasts. */
export function drawTimed(
  player: ChallengePlayer,
  recent: readonly RecentChallenge[],
  random: Random,
): { challenge: DrawnChallenge; days: number } | null {
  const candidates = CHALLENGES.filter((c) => c.sizes.includes("timed"));
  const choice = drawFrom(candidates, "timed", player, recent, random);
  return choice && { challenge: choice.challenge, days: choice.template.days ?? DEFAULT_DAYS };
}

const DEFAULT_DAYS = 5;

/** A challenge launched by hand, sized for the player; null while they cannot do it (e.g. dish still locked). */
export function specialFor(
  { key, ask, size, effort, reward }: SpecialChallenge,
  player: ChallengePlayer,
  random: Random,
): DrawnChallenge | null {
  const goal = pickOne(goalsFor(ask, size, player, effort), random);
  return goal ? { key, size, goal, reward: rewardFor(reward, player.level, goal) } : null;
}

type Choice = { template: ChallengeTemplate; challenge: DrawnChallenge };

/**
 * Theme first, then the challenge, then its details: otherwise the themes with
 * more dishes to choose from would take nearly every day. What the player got lately is
 * left out, unless nothing else suits them.
 */
function drawFrom(
  templates: readonly ChallengeTemplate[],
  size: ChallengeSize,
  player: ChallengePlayer,
  recent: readonly RecentChallenge[],
  random: Random,
): Choice | null {
  const options = templates.map((template) => ({ template, goals: goalsFor(template.ask, size, player) }));
  const fresh = options
    .filter(({ template }) => !recent.some(({ key }) => key === template.key))
    .map(({ template, goals }) => ({ template, goals: goals.filter((goal) => !recent.some((r) => sameSubject(r.goal, goal))) }));

  for (const pool of [fresh, options]) {
    const possible = pool.filter(({ goals }) => goals.length > 0);
    const theme = pickOne([...new Set(possible.map(({ template }) => template.theme))], random);
    const option = pickOne(possible.filter(({ template }) => template.theme === theme), random);
    const goal = option && pickOne(option.goals, random);
    if (!goal) continue;
    const reward = rewardFor(CHALLENGE_EFFORT[size].reward, player.level, goal);
    return { template: option.template, challenge: { key: option.template.key, size, goal, reward } };
  }
  return null;
}

/** About the same dish, line or purchase as another one. */
function sameSubject(a: ChallengeGoal, b: ChallengeGoal): boolean {
  if ("recipeKey" in a && "recipeKey" in b) return a.recipeKey === b.recipeKey;
  if (a.type === "line_pieces" && b.type === "line_pieces") return a.line === b.line;
  return a.type === "buy_item" && b.type === "buy_item" && a.itemKey === b.itemKey;
}

function rewardFor({ coinsPerLevel, premium }: ChallengeReward, level: number, goal: ChallengeGoal): DrawnChallenge["reward"] {
  const coins = Math.round(coinsPerLevel * level);
  if (goal.type !== "buy_item") return { coins, premium };
  const price = (findFurniture(goal.itemKey) ?? findSurface(goal.itemKey))?.price;
  return { coins: price?.currency === "coins" ? Math.min(coins, Math.floor(price.amount * MAX_SHARE_OF_PRICE)) : coins, premium };
}
