import "server-only";
import { identity } from "@/modules/identity";
import { sql } from "@/shared/db";
import { SECOND, systemNow } from "@/shared/kernel";
import { playBotTurn } from "./application/bot/play-turn";

/** The neighbor who plays alone (GDD §12). */
const BOT = { username: "claude", displayName: "Claude" };
const TURN_EVERY_MS = 30 * SECOND;

// In development the server may load this file again: only one loop must remain.
const globalForBot = globalThis as unknown as { __stopBotPlayer?: () => void };

/**
 * Plays the bot's café for as long as the server runs. Edge of the bot, like
 * server actions are of people: it owns the clock and the only timer in the
 * server. Two servers on the same database are safe: each action locks the café.
 */
export function startBotPlayer(): void {
  globalForBot.__stopBotPlayer?.();
  let timer: NodeJS.Timeout | undefined;
  let stopped = false;
  let lastProblem = "";

  const turn = async () => {
    try {
      await playBotTurn(await identity(sql).ensureBotUser(BOT), systemNow);
      lastProblem = "";
    } catch (error) {
      // Database down, or a person already owns the name: keep trying, but say it once.
      if (String(error) !== lastProblem) console.error("[bot] could not play", error);
      lastProblem = String(error);
    }
    if (!stopped) timer = setTimeout(turn, TURN_EVERY_MS).unref();
  };
  globalForBot.__stopBotPlayer = () => {
    stopped = true;
    clearTimeout(timer);
  };
  void turn();
}
