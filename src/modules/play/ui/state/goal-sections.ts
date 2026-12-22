import type { GameSnapshot } from "../../application/snapshot";

/** The missions panel after the lessons: what is for today, and everything that lasts longer. */
export type GoalSection = "today" | "more";
export const GOAL_SECTIONS: readonly GoalSection[] = ["today", "more"];

type Goals = Pick<GameSnapshot, "challenges" | "loyalty" | "progress">;

export function goalsOf(section: GoalSection, { challenges, progress }: Omit<Goals, "loyalty">) {
  const daily = challenges.filter(({ track }) => track === "daily");
  if (section === "today") return { challenges: daily, missions: [] };
  // The ones launched by hand first: they are the news of the moment.
  const special = challenges.filter(({ track }) => track === "special");
  const timed = challenges.filter(({ track }) => track === "timed");
  return { challenges: [...special, ...timed], missions: progress.missions };
}

/** How many things are waiting to be collected in each section; the loyalty card is in the first. */
export function waitingRewards(goals: Goals): Record<GoalSection, number> {
  const completed = (section: GoalSection) => {
    const { challenges, missions } = goalsOf(section, goals);
    return [...challenges, ...missions].filter((goal) => goal.completed).length;
  };
  return { today: completed("today") + (goals.loyalty.canStamp ? 1 : 0), more: completed("more") };
}

/** Names each goal for good: a challenge drawn again another day is a new one. */
export function goalIds(section: GoalSection, goals: Omit<Goals, "loyalty">): string[] {
  const { challenges, missions } = goalsOf(section, goals);
  return [...challenges.map(({ id }) => id), ...missions.map(({ key }) => key)];
}
