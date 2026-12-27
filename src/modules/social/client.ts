/** Client-safe API of the social module: view types and texts. */
export { arrivesAt, destinationOf, TILES_PER_SECOND, tileAt } from "./domain/stroll";
export type { Stroll, Tile } from "./domain/stroll";
export type { AllowanceView, GiftView, KeepsakeView, LetterView, MealView, NeighborActionView, WordsView } from "./application/views";
export { giftWait, type GiftWait, type SentGift } from "./domain/gift";
export { LETTER_MAX_LENGTH, letterLength } from "./domain/letter";
export { canTalkToNeighbors } from "./domain/neighbor-talk";
export { LINES_PER_SPEAKER, SPEECH_MAX_LENGTH, speechLength } from "./domain/speech";
export type { Mess } from "./domain/messes";
export type { NeighborActionKind } from "./domain/neighbor-action";
export type { SocialErrorCode } from "./domain/errors";
export { messages } from "./ui/messages";
