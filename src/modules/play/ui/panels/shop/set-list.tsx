import type { SetLine } from "./set-lines";

/** The sets of a piece, in its details: a check marks the ones the room already has. */
export function SetList({ sets, isShort = false }: { sets: readonly SetLine[]; isShort?: boolean }) {
  return sets.map(({ key, text, short, complete }) => (
    <span key={key} className="block font-bold text-[#1f7a55]">
      {complete && (
        <>
          <span aria-hidden="true">✓ </span>
          <span className="sr-only">Conjunto completo: </span>
        </>
      )}
      {isShort ? short : text}
    </span>
  ));
}
