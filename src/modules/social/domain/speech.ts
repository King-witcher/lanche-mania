import { ensure } from "@/shared/kernel";
import { SocialError } from "./errors";

/** What a player says out loud in a café: one balloon, readable at a glance. */
export const SPEECH_MAX_LENGTH = 120;

/** For this long after it was said, everybody there hears of it: enough for each screen to ask at least twice. */
const SPEECH_NEWS_MS = 10_000;
export const isStillHeard = (saidAt: Date, now: Date): boolean => now.getTime() - saidAt.getTime() < SPEECH_NEWS_MS;

/** A balloon is one paragraph. */
const tidy = (raw: string): string => raw.replace(/\s+/g, " ").trim();

/** The words as they appear in the balloon. */
export function normalizeSpeech(raw: string): string {
  const text = tidy(raw);
  // An emoji is one character.
  const { length } = [...text];
  ensure(length > 0, SocialError.speechEmpty);
  ensure(length <= SPEECH_MAX_LENGTH, SocialError.speechTooLong, { max: SPEECH_MAX_LENGTH });
  return text;
}
