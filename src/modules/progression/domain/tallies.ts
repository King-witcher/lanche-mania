import type { ProgressEvent } from "./missions";

/** How many times something happened to a player, in total or in one batch of events. */
export type EventTally = {
  eventType: ProgressEvent["type"];
  /** Recipe key or furniture kind; "" for events about nothing in particular. */
  subject: string;
  total: number;
};

/** Sums the events, one tally per type and subject. */
export function tallyEvents(events: readonly ProgressEvent[]): EventTally[] {
  const tallies = new Map<string, EventTally>();
  for (const event of events) {
    if (event.count <= 0) continue;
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
  eventType: ProgressEvent["type"],
  subject?: string,
): number {
  return tallies
    .filter((t) => t.eventType === eventType && (subject === undefined || t.subject === subject))
    .reduce((sum, t) => sum + t.total, 0);
}

/** The different subjects an event type happened to at least once. */
export function subjectsOf(tallies: readonly EventTally[], eventType: ProgressEvent["type"]): string[] {
  return [...new Set(tallies.filter((t) => t.eventType === eventType && t.total > 0).map((t) => t.subject))];
}

function subjectOf(event: ProgressEvent): string {
  switch (event.type) {
    case "recipe_cooked":
      return event.recipeKey;
    case "furniture_bought":
      return event.kind;
    default:
      return "";
  }
}
