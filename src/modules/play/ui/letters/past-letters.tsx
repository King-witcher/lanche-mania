import type { CorrespondenceLetterView } from "@/modules/social/client";
import { cx } from "../theme";
import { sentAgoText } from "./letter-text";

type PastLettersProps = {
  letters: readonly CorrespondenceLetterView[];
  /** Whoever is on the other side; the rest was written by the player. */
  neighborId: string;
  neighborName: string;
  nowMs: number;
};

/** Letters already exchanged with a neighbor, as small notes, in the order given. */
export function PastLetters({ letters, neighborId, neighborName, nowMs }: PastLettersProps) {
  return (
    <ul className="flex flex-col gap-1.5">
      {letters.map(({ id, senderId, text, sentAt }) => {
        const isMine = senderId !== neighborId;
        return (
          <li key={id} className={cx("gm-letter-past", isMine && "gm-letter-past-mine")}>
            <p className="flex items-baseline justify-between gap-2 text-xs leading-tight">
              <span className="truncate font-bold">{isMine ? "Você" : neighborName}</span>
              <span className="shrink-0 opacity-75">{sentAgoText(sentAt, nowMs)}</span>
            </p>
            <p className="gm-letter-past-text whitespace-pre-wrap wrap-anywhere">{text}</p>
          </li>
        );
      })}
    </ul>
  );
}
