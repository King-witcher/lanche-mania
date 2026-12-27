import { ensure } from "@/shared/kernel";
import { DAY } from "@/shared/kernel/time";
import { SocialError } from "./errors";

/** Fits the sheet of paper on a phone without scrolling. */
export const LETTER_MAX_LENGTH = 280;
/** Letters of one person waiting in the same mailbox: then the owner has to read some before more arrive. */
export const MAX_UNREAD_PER_SENDER = 5;
/** Of one person to all neighbors, in a rolling day. Only against abuse: far above what a long chat takes. */
export const LETTERS_PER_DAY = 50;

/** As written, line breaks included; only the blank space around it and long gaps go away. */
const tidy = (raw: string): string =>
  raw
    .replace(/\r\n?/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/** How much of the paper a text takes once tidied, counted like Postgres does: an emoji is one character. */
export const letterLength = (raw: string): number => [...tidy(raw)].length;

/** The text as it is mailed. */
export function normalizeLetter(raw: string): string {
  ensure(letterLength(raw) > 0, SocialError.letterEmpty);
  return normalizeNote(raw);
}

/** The few words that go with a present, on the same paper. They may be none. */
export function normalizeNote(raw: string): string {
  ensure(letterLength(raw) <= LETTER_MAX_LENGTH, SocialError.letterTooLong, { max: LETTER_MAX_LENGTH });
  return tidy(raw);
}

export function assertMailboxTakes(unreadFromSender: number): void {
  ensure(unreadFromSender < MAX_UNREAD_PER_SENDER, SocialError.mailboxFull, { max: MAX_UNREAD_PER_SENDER });
}

/** Letters sent after this still count for `LETTERS_PER_DAY`. */
export const lettersSince = (now: Date): Date => new Date(now.getTime() - DAY);

export function assertMaySend(sentInTheDay: number): void {
  ensure(sentInTheDay < LETTERS_PER_DAY, SocialError.letterLimit, { max: LETTERS_PER_DAY });
}
