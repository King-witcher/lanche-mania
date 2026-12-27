import "server-only";
import type { Db } from "@/shared/db";
import { endVisit } from "./application/end-visit";
import { forgetOldLines, type ForgetOldLinesInput } from "./application/forget-old-lines";
import { getAllowance, type GetAllowanceInput } from "./application/get-allowance";
import { hearLines, type HearLinesInput } from "./application/hear-lines";
import { getVisit, type GetVisitInput } from "./application/get-visit";
import { listGifts } from "./application/list-gifts";
import { listKeepsakes } from "./application/list-keepsakes";
import { listLetters } from "./application/list-letters";
import { listMesses, type ListMessesInput } from "./application/list-messes";
import { listSentGifts, type ListSentGiftsInput } from "./application/list-sent-gifts";
import { listSpokenLines, type ListSpokenLinesInput } from "./application/list-spoken-lines";
import { listVisits, type ListVisitsInput } from "./application/list-visits";
import { openGift, type OpenGiftInput } from "./application/open-gift";
import { readLetter, type ReadLetterInput } from "./application/read-letter";
import { type HelpDone, recordHelp, type RecordHelpInput } from "./application/record-help";
import { recordOrder, type RecordOrderInput } from "./application/record-order";
import { recordRating, type RecordRatingInput } from "./application/record-rating";
import { renewVisit, type RenewVisitInput } from "./application/renew-visit";
import { sendGift, type SendGiftInput } from "./application/send-gift";
import { sendLetter, type SendLetterInput } from "./application/send-letter";
import { setFavorite, type SetFavoriteInput } from "./application/set-favorite";
import { speak, type SpeakInput } from "./application/speak";
import { startStroll, type StartStrollInput, type VisitInput } from "./application/start-stroll";
import { takeOpenedGifts, type TakeOpenedGiftsInput } from "./application/take-opened-gifts";
import { takeUnseenForHost, type TakeUnseenInput } from "./application/take-unseen-for-host";
import { SqlFavoriteRepository } from "./infrastructure/sql-favorite-repository";
import { SqlGiftRepository } from "./infrastructure/sql-gift-repository";
import { SqlLetterRepository } from "./infrastructure/sql-letter-repository";
import { SqlNeighborActionRepository } from "./infrastructure/sql-neighbor-action-repository";
import { SqlSpeechRepository } from "./infrastructure/sql-speech-repository";
import { SqlVisitRepository } from "./infrastructure/sql-visit-repository";

/** Server API of the neighbors' limits and log. Pass the action's transaction as `db`. */
export function social(db: Db) {
  const deps = {
    actions: new SqlNeighborActionRepository(db),
    favorites: new SqlFavoriteRepository(db),
    gifts: new SqlGiftRepository(db),
    letters: new SqlLetterRepository(db),
    speech: new SqlSpeechRepository(db),
    visits: new SqlVisitRepository(db),
  };
  return {
    getAllowance: (input: GetAllowanceInput) => getAllowance(deps, input),
    recordOrder: (input: RecordOrderInput) => recordOrder(deps, input),
    recordHelp: (input: RecordHelpInput) => recordHelp(deps, input),
    recordRating: (input: RecordRatingInput) => recordRating(deps, input),
    listMesses: (input: ListMessesInput) => listMesses(deps, input),
    listFavorites: (playerId: string) => deps.favorites.listByPlayer(playerId),
    setFavorite: (input: SetFavoriteInput) => setFavorite(deps, input),
    sendLetter: (input: SendLetterInput) => sendLetter(deps, input),
    listLetters: (recipientId: string) => listLetters(deps, recipientId),
    readLetter: (input: ReadLetterInput) => readLetter(deps, input),
    sendGift: (input: SendGiftInput) => sendGift(deps, input),
    listGifts: (recipientId: string) => listGifts(deps, recipientId),
    listKeepsakes: (playerId: string) => listKeepsakes(deps, playerId),
    listSentGifts: (input: ListSentGiftsInput) => listSentGifts(deps, input),
    openGift: (input: OpenGiftInput) => openGift(deps, input),
    takeOpenedGifts: (input: TakeOpenedGiftsInput) => takeOpenedGifts(deps, input),
    getVisit: (input: GetVisitInput) => getVisit(deps, input),
    listVisits: (input: ListVisitsInput) => listVisits(deps, input),
    startStroll: (input: StartStrollInput) => startStroll(deps, input),
    listSpokenLines: (input: ListSpokenLinesInput) => listSpokenLines(deps, input),
    hearLines: (input: HearLinesInput) => hearLines(deps, input),
    forgetOldLines: (input: ForgetOldLinesInput) => forgetOldLines(deps, input),
    speak: (input: SpeakInput) => speak(deps, input),
    renewVisit: (input: RenewVisitInput) => renewVisit(deps, input),
    endVisit: (input: VisitInput) => endVisit(deps, input),
    takeUnseenForHost: (input: TakeUnseenInput) => takeUnseenForHost(deps, input),
  };
}

export type SocialApi = ReturnType<typeof social>;
export type { GetAllowanceInput, HelpDone, RecordHelpInput, RecordOrderInput, RecordRatingInput, SetFavoriteInput, TakeUnseenInput };
export type {
  AllowanceView,
  GiftView,
  GuestView,
  KeepsakeView,
  LetterView,
  MealView,
  NeighborActionView,
  SpokenLineView,
  VisitView,
  WordsView,
} from "./application/views";
export type { NeighborActionKind } from "./domain/neighbor-action";
export type { SentGift } from "./domain/gift";
export type { Mess, MessSpots } from "./domain/messes";
export { assignCityLots, type LotCandidate } from "./domain/city-lots";
export { arrivesAt, destinationOf, tileAt } from "./domain/stroll";
export type { OrderPlan } from "./domain/neighbor-limits";
export { SocialError, type SocialErrorCode } from "./domain/errors";
