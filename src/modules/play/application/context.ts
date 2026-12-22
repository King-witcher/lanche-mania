import { cafe, type CafeApi } from "@/modules/cafe";
import { dining, type DiningApi } from "@/modules/dining";
import { economy, type Economy } from "@/modules/economy";
import { kitchen, type Kitchen } from "@/modules/kitchen";
import { progression, type Progression } from "@/modules/progression";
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
  /** pt-BR celebration texts (level-ups, missions) shown by the game screen. */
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
    notices: [],
  };
}

/** The body of a player action, run after init + lock + sync. */
export type PlayWork = (ctx: PlayContext) => Promise<void>;
