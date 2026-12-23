import type { SetLine } from "./set-lines";

/** The sets of a piece, in its details: a check marks the ones the room already has. */
export function SetList({ sets }: { sets: readonly SetLine[] }) {
  return sets.map(({ key, text, complete }) => (
    <span key={key} className="block font-bold text-[#1f7a55]">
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
