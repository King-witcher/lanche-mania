import "server-only";
import type { Db } from "@/shared/db";
import { getAllowance, type GetAllowanceInput } from "./application/get-allowance";
import { recordHelp, type RecordHelpInput } from "./application/record-help";
import { recordOrder, type RecordOrderInput } from "./application/record-order";
import { setFavorite, type SetFavoriteInput } from "./application/set-favorite";
import { takeUnseenForHost, type TakeUnseenInput } from "./application/take-unseen-for-host";
import { SqlFavoriteRepository } from "./infrastructure/sql-favorite-repository";
import { SqlNeighborActionRepository } from "./infrastructure/sql-neighbor-action-repository";

/** Server API of the neighbors' limits and log. Pass the action's transaction as `db`. */
export function social(db: Db) {
  const deps = { actions: new SqlNeighborActionRepository(db), favorites: new SqlFavoriteRepository(db) };
  return {
    getAllowance: (input: GetAllowanceInput) => getAllowance(deps, input),
    recordOrder: (input: RecordOrderInput) => recordOrder(deps, input),
    recordHelp: (input: RecordHelpInput) => recordHelp(deps, input),
    listFavorites: (playerId: string) => deps.favorites.listByPlayer(playerId),
    setFavorite: (input: SetFavoriteInput) => setFavorite(deps, input),
    takeUnseenForHost: (input: TakeUnseenInput) => takeUnseenForHost(deps, input),
  };
}

export type SocialApi = ReturnType<typeof social>;
export type { GetAllowanceInput, RecordHelpInput, RecordOrderInput, SetFavoriteInput, TakeUnseenInput };
export type { AllowanceView, NeighborActionView } from "./application/views";
export type { HelpKind, NeighborActionKind } from "./domain/neighbor-action";
export { assignCityLots, type LotCandidate } from "./domain/city-lots";
export type { OrderPlan } from "./domain/neighbor-limits";
export { SocialError, type SocialErrorCode } from "./domain/errors";
