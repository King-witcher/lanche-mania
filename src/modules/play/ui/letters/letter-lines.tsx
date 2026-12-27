/** What somebody wrote, on the ruled lines of the sheet. */
export function LetterLines({ text }: { text: string }) {
  return <p className="gm-letter-lines gm-scroll whitespace-pre-wrap wrap-anywhere">{text}</p>;
}
