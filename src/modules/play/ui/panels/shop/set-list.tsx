import type { SetLine } from "./set-lines";

/** The sets of a piece, on its card: a check marks the ones the room already has. */
export function SetList({ sets, className }: { sets: readonly SetLine[]; className?: string }) {
  return sets.map(({ key, text, complete }) => (
    <span key={key} className={className ?? "block font-bold text-[#a9dfc6]"}>
      {complete && (
        <>
          <span aria-hidden="true">✓ </span>
          <span className="sr-only">Conjunto completo: </span>
        </>
      )}
      {text}
    </span>
  ));
}
