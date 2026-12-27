import { ensure } from "@/shared/kernel";
import { SocialError } from "./errors";

/** What a player says out loud in a café: one balloon, readable at a glance. */
export const SPEECH_MAX_LENGTH = 120;

/** For this long after it was said, everybody there hears of it: enough for each screen to ask at least twice. */
const SPEECH_NEWS_MS = 10_000;
export const newsSince = (now: Date): Date => new Date(now.getTime() - SPEECH_NEWS_MS);

/** The balloons one person may have over their head. More would cover the room, so no more are kept for an owner who is away. */
export const LINES_PER_SPEAKER = 3;

/** A balloon is one paragraph. */
const tidy = (raw: string): string => raw.replace(/\s+/g, " ").trim();

/** An emoji is one letter. */
export const speechLength = (text: string): number => [...text].length;

/** The words as they appear in the balloon. */
export function normalizeSpeech(raw: string): string {
  const text = tidy(raw);
  const length = speechLength(text);
  ensure(length > 0, SocialError.speechEmpty);
  ensure(length <= SPEECH_MAX_LENGTH, SocialError.speechTooLong, { max: SPEECH_MAX_LENGTH });
  return text;
}
