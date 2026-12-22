import { cafe, type CafeApi } from "@/modules/cafe";
import { dining, type DiningApi } from "@/modules/dining";
import { economy, type Economy } from "@/modules/economy";
import { identity, type IdentityApi } from "@/modules/identity";
import { kitchen, type Kitchen } from "@/modules/kitchen";
import { progression, type Progression } from "@/modules/progression";
import { social, type SocialApi } from "@/modules/social";
import type { Db } from "@/shared/db";

/**
 * Everything one player action needs: the module APIs bound to the SAME
 * transaction, the player and the instant of the request. Use cases receive
 * it instead of opening transactions, so they compose (and tests can run
 * them inside a transaction that is rolled back).
 */
export type PlayContext = {
  tx: Db;
  playerId: string;
  /** Read once at the edge; every rule in the action sees the same instant. */
  now: Date;
  cafe: CafeApi;
  kitchen: Kitchen;
  dining: DiningApi;
  economy: Economy;
  progression: Progression;
  social: SocialApi;
  /** Only to look players up (neighbors); auth stays at the edge. */
  identity: IdentityApi;
  /** pt-BR celebration texts (missions, what neighbors did) shown by the game screen. */
  notices: string[];
};

export function createPlayContext(tx: Db, playerId: string, now: Date): PlayContext {
  return {
    tx,
    playerId,
    now,
    cafe: cafe(tx),
    kitchen: kitchen(tx),
    dining: dining(tx),
    economy: economy(tx),
    progression: progression(tx),
    social: social(tx),
    identity: identity(tx),
    notices: [],
  };
}

/** The body of a player action, run after init + lock + sync. */
export type PlayWork = (ctx: PlayContext) => Promise<void>;
