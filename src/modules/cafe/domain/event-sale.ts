import { isEventOpen, eventCollectionOf } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";

/** The pieces of an event are only for sale while it lasts. Whoever has one keeps it. */
export function ensureEventOpen({ key }: { key: string }, now: Date): void {
  const collection = eventCollectionOf(key);
  if (collection && !isEventOpen(collection, now.getTime())) throw new DomainError("cafe.event_over", undefined, { key });
}
