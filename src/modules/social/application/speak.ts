import { ensure } from "@/shared/kernel";
import { SocialError } from "../domain/errors";
import { assertCanSpeakAt } from "../domain/neighbor-talk";
import { normalizeSpeech } from "../domain/speech";
import { presentSince } from "../domain/stroll";
import type { SocialDeps } from "./ports";

export type SpeakInput = { speakerId: string; speakerLevel: number; hostId: string; text: string; now: Date };

/** Says something at the café where they are, their own or a neighbor's. Needs no café lock: it touches nobody's game. */
export async function speak({ visits }: Pick<SocialDeps, "visits">, { speakerId, speakerLevel, hostId, text, now }: SpeakInput): Promise<void> {
  assertCanSpeakAt({ speakerId, hostId, speakerLevel });
  const wasHeard = await visits.say(speakerId, hostId, { text: normalizeSpeech(text), saidAt: now }, presentSince(now));
  ensure(wasHeard, SocialError.notThere);
}
