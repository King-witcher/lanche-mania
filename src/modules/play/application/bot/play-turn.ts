import type { CurrentUser } from "@/modules/identity";
import { runPlayerAction } from "../run-player-action";
import type { GameSnapshot } from "../snapshot";
import { workFor } from "./bot-action";
import { actionId, nextAction } from "./next-action";

/** Enough to empty and fill every stove of a big kitchen; what is left waits for the next turn. */
const MAX_ACTIONS = 300;

/**
 * One visit of the bot to its café: does everything there is to do now, one
 * action (and one transaction) at a time, through the same pipeline as people.
 */
export async function playBotTurn(bot: CurrentUser, clock: () => Date): Promise<GameSnapshot | undefined> {
  const refused = new Set<string>();
  let { snapshot } = await runPlayerAction(bot, clock(), async () => {});

  for (let done = 0; snapshot && done < MAX_ACTIONS; done++) {
    const action = nextAction(snapshot, refused);
    if (!action) break;
    const result = await runPlayerAction(bot, clock(), workFor(action));
    if (!result.ok) {
      refused.add(actionId(action));
      console.warn(`[bot] ${action.type} refused: ${result.code}`);
    }
    snapshot = result.snapshot;
  }
  return snapshot;
}
