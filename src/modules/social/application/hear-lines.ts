import { forgetOldLines } from "./forget-old-lines";
import type { SocialDeps } from "./ports";

export type HearLinesInput = { hostId: string; ids: readonly string[]; now: Date };

/** The owner of the café read these: they are not kept any longer. Repeating it changes nothing. */
export async function hearLines(deps: Pick<SocialDeps, "speech">, { hostId, ids, now }: HearLinesInput): Promise<void> {
  if (ids.length === 0) return;
  await deps.speech.markHeard(hostId, ids, now);
  await forgetOldLines(deps, { hostId, now });
}
