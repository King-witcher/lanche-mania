import { newsSince } from "../domain/speech";
import type { SocialDeps } from "./ports";
import { type SpokenLineView, toSpokenLineView } from "./views";

/** `forHost`: the owner is the one asking, and also gets what they have not heard yet. */
export type ListSpokenLinesInput = { hostId: string; forHost: boolean; now: Date };

/** What was just said out loud at this café, oldest first. */
export async function listSpokenLines({ speech }: Pick<SocialDeps, "speech">, { hostId, forHost, now }: ListSpokenLinesInput): Promise<SpokenLineView[]> {
  const since = newsSince(now);
  const lines = await (forHost ? speech.listForHost(hostId, since) : speech.listRecent(hostId, since));
  return lines.map(toSpokenLineView);
}
