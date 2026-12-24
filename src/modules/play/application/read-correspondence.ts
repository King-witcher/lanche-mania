import type { CorrespondenceLetterView } from "@/modules/social/client";
import { sql } from "@/shared/db";
import { createPlayContext } from "./context";
import { failure, type Failure } from "./failure";

export type CorrespondenceResult = { ok: true; letters: CorrespondenceLetterView[] } | Failure;

/**
 * The letters between the player and a neighbor. Asked when a sheet of paper
 * opens, instead of going along in every snapshot. Only reads: no lock, no sync.
 */
export async function readCorrespondence(playerId: string, neighborId: string, now: Date): Promise<CorrespondenceResult> {
  try {
    return { ok: true, letters: await createPlayContext(sql, playerId, now).social.listCorrespondence({ playerId, neighborId }) };
  } catch (error) {
    return failure(error, "reading a correspondence");
  }
}
