import type { PlayContext } from "../../pipeline/context";

/** The player closed the notice of the coins given back: it does not open again. */
export async function acknowledgeRefund({ economy, playerId, now }: PlayContext): Promise<void> {
  await economy.acknowledgeRefund({ playerId, now });
}
