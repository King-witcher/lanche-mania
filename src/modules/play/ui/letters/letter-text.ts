import { type LetterView, messages } from "@/modules/social/client";
import { DAY, HOUR, MINUTE } from "@/shared/kernel/time";
import type { NeighborView } from "../../application/contracts/snapshot";

export const LETTERS_LOCKED_TEXT = messages["social.letters_locked"];

export const unreadLetters = (letters: readonly LetterView[]): LetterView[] => letters.filter(({ isRead }) => !isRead);

/** A letter or a present. Without a sender when the game gave it. */
type Mail = { senderId: string | null };

/** Whoever sent it is a neighbor, unless their account is gone. */
export const senderOf = ({ senderId }: Mail, neighbors: readonly NeighborView[]): NeighborView | undefined =>
  neighbors.find(({ id }) => id === senderId);

export const senderName = (mail: Mail, neighbors: readonly NeighborView[]): string =>
  senderOf(mail, neighbors)?.displayName ?? "Um vizinho";

/** Relative, so the server and the browser never disagree about the time zone. */
export function sentAgoText(sentAt: number, nowMs: number): string {
  const age = nowMs - sentAt;
  if (age < MINUTE) return "agora há pouco";
  if (age < HOUR) return `há ${Math.floor(age / MINUTE)} min`;
  if (age < DAY) return `há ${Math.floor(age / HOUR)} h`;
  const days = Math.floor(age / DAY);
  return days === 1 ? "há 1 dia" : `há ${days} dias`;
}

export const letterSentText = ({ displayName }: NeighborView): string => `Cartinha enviada para ${displayName}!`;

/** The notice when letters arrive, or when the player comes back to them. */
export function letterNewsText(fresh: readonly LetterView[], neighbors: readonly NeighborView[]): string | null {
  if (fresh.length === 0) return null;
  const names = [...new Set(fresh.map((letter) => senderName(letter, neighbors)))];
  if (names.length > 1) return `Chegaram ${fresh.length} cartinhas na sua caixa de correio!`;
  return fresh.length === 1 ? `Chegou uma cartinha de ${names[0]}!` : `Chegaram ${fresh.length} cartinhas de ${names[0]}!`;
}
