import type { MissionEvent, ProgressEvent } from "./missions";

/** How many times something happened to a player, in total or in one batch of events. */
export type EventTally = {
  eventType: MissionEvent["type"];
  /** Recipe key or furniture kind; "" for events about nothing in particular. */
  subject: string;
  total: number;
};

/** Sums the events missions look at, one tally per type and subject. */
export function tallyEvents(events: readonly ProgressEvent[]): EventTally[] {
  const tallies = new Map<string, EventTally>();
  for (const event of events) {
    if (!isMissionEvent(event) || event.count <= 0) continue;
    const subject = subjectOf(event);
    const id = `${event.type}:${subject}`;
    const total = (tallies.get(id)?.total ?? 0) + event.count;
    tallies.set(id, { eventType: event.type, subject, total });
  }
  return [...tallies.values()];
}

/** Total of an event type; without a subject, of every subject. */
export function totalOf(
  tallies: readonly EventTally[],
  eventType: MissionEvent["type"],
  subject?: string,
): number {
  return tallies
    .filter((t) => t.eventType === eventType && (subject === undefined || t.subject === subject))
    .reduce((sum, t) => sum + t.total, 0);
}

/** The different subjects an event type happened to at least once. */
export function subjectsOf(tallies: readonly EventTally[], eventType: MissionEvent["type"]): string[] {
  return [...new Set(tallies.filter((t) => t.eventType === eventType && t.total > 0).map((t) => t.subject))];
}

/** The others only matter to the challenges open at the moment, so they leave no total behind. */
function isMissionEvent(event: ProgressEvent): event is MissionEvent {
  switch (event.type) {
    case "recipe_cooked":
    case "customers_served":
    case "served_at_five_stars":
    case "furniture_bought":
    case "decor_placed":
    case "waiter_hired":
    case "servings_seasoned":
    case "potion_used":
    case "closing_scheduled":
      return true;
    default:
      return false;
  }
}

function subjectOf(event: MissionEvent): string {
  switch (event.type) {
    case "recipe_cooked":
      return event.recipeKey;
    case "furniture_bought":
      return event.kind;
    default:
      return "";
  }
}
