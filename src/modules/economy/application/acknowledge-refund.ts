import type { EconomyDeps } from "./ports";

export type AcknowledgeRefundInput = { playerId: string; now: Date };

/** The player saw how much was given back. The coins were already theirs. */
export async function acknowledgeRefund({ wallets }: EconomyDeps, { playerId, now }: AcknowledgeRefundInput): Promise<void> {
  await wallets.clearUnseenRefund(playerId, now);
}
