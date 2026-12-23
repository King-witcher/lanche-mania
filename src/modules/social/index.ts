import "server-only";
import type { Db } from "@/shared/db";
import { endVisit, type EndVisitInput } from "./application/end-visit";
import { getAllowance, type GetAllowanceInput } from "./application/get-allowance";
import { getVisit, type VisitInput } from "./application/get-visit";
import { listVisits, type ListVisitsInput } from "./application/list-visits";
import { recordHelp, type RecordHelpInput } from "./application/record-help";
import { recordOrder, type RecordOrderInput } from "./application/record-order";
import { renewVisit } from "./application/renew-visit";
import { setFavorite, type SetFavoriteInput } from "./application/set-favorite";
import { startStroll, type StartStrollInput } from "./application/start-stroll";
import { takeUnseenForHost, type TakeUnseenInput } from "./application/take-unseen-for-host";
import { SqlFavoriteRepository } from "./infrastructure/sql-favorite-repository";
import { SqlNeighborActionRepository } from "./infrastructure/sql-neighbor-action-repository";
import { SqlVisitRepository } from "./infrastructure/sql-visit-repository";

/** Server API of the neighbors' limits and log. Pass the action's transaction as `db`. */
export function social(db: Db) {
  const deps = {
    actions: new SqlNeighborActionRepository(db),
    favorites: new SqlFavoriteRepository(db),
    visits: new SqlVisitRepository(db),
  };
  return {
    getAllowance: (input: GetAllowanceInput) => getAllowance(deps, input),
    recordOrder: (input: RecordOrderInput) => recordOrder(deps, input),
    recordHelp: (input: RecordHelpInput) => recordHelp(deps, input),
    listFavorites: (playerId: string) => deps.favorites.listByPlayer(playerId),
    setFavorite: (input: SetFavoriteInput) => setFavorite(deps, input),
    getVisit: (input: VisitInput) => getVisit(deps, input),
    listVisits: (input: ListVisitsInput) => listVisits(deps, input),
    startStroll: (input: StartStrollInput) => startStroll(deps, input),
    renewVisit: (input: VisitInput) => renewVisit(deps, input),
    endVisit: (input: EndVisitInput) => endVisit(deps, input),
    takeUnseenForHost: (input: TakeUnseenInput) => takeUnseenForHost(deps, input),
  };
}

export type SocialApi = ReturnType<typeof social>;
export type { GetAllowanceInput, RecordHelpInput, RecordOrderInput, SetFavoriteInput, TakeUnseenInput };
export type { AllowanceView, NeighborActionView, VisitView } from "./application/views";
export type { NeighborActionKind } from "./domain/neighbor-action";
export { assignCityLots, type LotCandidate } from "./domain/city-lots";
export { arrivesAt, destinationOf, tileAt } from "./domain/stroll";
export type { OrderPlan } from "./domain/neighbor-limits";
export { SocialError, type SocialErrorCode } from "./domain/errors";
