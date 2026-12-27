import { newsSince } from "../domain/speech";
import { presentSince } from "../domain/stroll";
import type { SocialDeps } from "./ports";

export type ForgetOldLinesInput = { hostId: string; now: Date };

/** What was read, and what was said by who already left: this is talk, not a log. */
export async function forgetOldLines({ speech }: Pick<SocialDeps, "speech">, { hostId, now }: ForgetOldLinesInput): Promise<void> {
  await speech.forgetOld(hostId, newsSince(now), presentSince(now));
}
