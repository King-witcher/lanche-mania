"use client";

import { type PointerEvent, useId, useRef, useState } from "react";
import { coinRadius, isOpen, type Point, type Size, scratchedCells } from "./scratch-area";

type FoilHint = "coin" | "diamond";
export type FoilMetal = "silver" | "gold";

/** The symbol in the color of its foil, as if printed on it. */
const PRINT: Record<FoilMetal, string> = {
  silver: "opacity-75 grayscale",
  gold: "opacity-80 sepia saturate-200",
};

type ScratchFoilProps = {
  label: string;
  hint: FoilHint;
  metal: FoilMetal;
  disabled: boolean;
  /** Enough is gone. When it answers false the prize was not paid, and the foil comes back. */
  onOpen: () => Promise<boolean>;
};

/** The foil of the day: rubbed off with the finger or the mouse; from the keyboard, all at once. */
export function ScratchFoil({ label, hint, metal, disabled, onOpen }: ScratchFoilProps) {
  const [path, setPath] = useState("");
  const [coin, setCoin] = useState(0);
  const [open, setOpen] = useState(false);
  const last = useRef<Point | null>(null);
  const gone = useRef(new Set<number>());

  const finish = async () => {
    setOpen(true);
    last.current = null;
    if (await onOpen()) return;
    gone.current.clear();
    setPath("");
    setOpen(false);
  };

  const rub = (event: PointerEvent<HTMLButtonElement>, from: Point | null) => {
    const { to, size } = pointOn(event);
    for (const cell of scratchedCells(from ?? to, to, size)) gone.current.add(cell);
    last.current = to;
    setCoin(coinRadius(size) * 2);
    // The tiny line makes the first touch a round dot.
    setPath((drawn) => `${drawn}${from ? "" : `M${to.x} ${to.y}l0.01 0`}L${to.x} ${to.y}`);
    if (isOpen(gone.current)) void finish();
  };

  const lift = () => {
    last.current = null;
  };

  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled || open}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        rub(event, null);
      }}
      onPointerMove={(event) => last.current && rub(event, last.current)}
      onPointerUp={lift}
      onPointerCancel={lift}
      // A click without a pointer: Enter, Space or a screen reader.
      onClick={(event) => event.detail === 0 && void finish()}
      className={`absolute inset-0 cursor-grab touch-none rounded-lg transition-opacity duration-300 outline-offset-2 focus-visible:outline-3 focus-visible:outline-[#f2a541] active:cursor-grabbing ${open ? "pointer-events-none opacity-0" : ""}`}
    >
      <Foil hint={hint} metal={metal} scratches={path} coin={coin} />
    </button>
  );
}

type FoilProps = { hint: FoilHint; metal: FoilMetal; scratches?: string; coin?: number };

/** Metal over a prize, printed with what is under it, but not how much. */
export function Foil({ hint, metal, scratches = "", coin = 0 }: FoilProps) {
  const id = useId();
  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full rounded-lg">
      <defs>
        <mask id={`${id}-left`} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
          <rect width="100%" height="100%" fill="#fff" />
          <path d={scratches} fill="none" stroke="#000" strokeWidth={coin} strokeLinecap="round" strokeLinejoin="round" />
        </mask>
      </defs>
      <g mask={`url(#${id}-left)`}>
        <image href={`/ui/scratch_foil_${metal}.png`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" />
        <image href={`/ui/icon_${hint}.png`} x="22%" y="15%" width="56%" height="70%" className={PRINT[metal]} />
      </g>
    </svg>
  );
}

/** What is left of the foil around a prize already seen. */
export function ScratchedFoil({ metal }: { metal: FoilMetal }) {
  return (
    <span
      aria-hidden
      className="absolute inset-0 rounded-lg bg-size-[100%_100%]"
      style={{ backgroundImage: `url("/ui/scratch_done_${metal}.png")` }}
    />
  );
}

function pointOn(event: PointerEvent<HTMLElement>): { to: Point; size: Size } {
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
  const round = (value: number) => Math.round(value * 10) / 10;
  return { to: { x: round(event.clientX - left), y: round(event.clientY - top) }, size: { width, height } };
}
