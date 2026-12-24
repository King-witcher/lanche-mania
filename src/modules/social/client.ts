/** Client-safe API of the social module: view types and texts. */
export { arrivesAt, destinationOf, TILES_PER_SECOND } from "./domain/stroll";
export type { Tile } from "./domain/stroll";
export type { AllowanceView, MealView, NeighborActionView } from "./application/views";
export type { Mess } from "./domain/messes";
export type { NeighborActionKind } from "./domain/neighbor-action";
export type { SocialErrorCode } from "./domain/errors";
export { messages } from "./ui/messages";
