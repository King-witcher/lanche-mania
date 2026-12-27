import { ensure } from "@/shared/kernel";
import { SocialError } from "../domain/errors";
import { assertCanSpeakAt } from "../domain/neighbor-talk";
import { LINES_PER_SPEAKER, newsSince, normalizeSpeech } from "../domain/speech";
import { presentSince } from "../domain/stroll";
import { forgetOldLines } from "./forget-old-lines";
import type { SocialDeps } from "./ports";

/** `lineId` is born on the screen, one per line: sent again after a lost answer, it is not said twice. */
export type SpeakInput = { lineId: string; speakerId: string; speakerLevel: number; hostId: string; text: string; now: Date };

/** Says something at the café where they are, their own or a neighbor's. Needs no café lock: it touches nobody's game. */
export async function speak(deps: Pick<SocialDeps, "speech">, { lineId, speakerId, speakerLevel, hostId, text, now }: SpeakInput): Promise<void> {
  assertCanSpeakAt({ speakerId, hostId, speakerLevel });
  const wasSaid = await deps.speech.say({ id: lineId, speakerId, hostId, text: normalizeSpeech(text), saidAt: now }, presentSince(now));
  ensure(wasSaid, SocialError.notThere);
  await forgetOldLines(deps, { hostId, now });
  await deps.speech.keepLastUnheard(hostId, speakerId, LINES_PER_SPEAKER, newsSince(now));
}
