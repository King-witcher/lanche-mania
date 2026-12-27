import { Container } from "pixi.js";
import { balloonView } from "./balloon-view";
import type { PlayerLine } from "./player-words";

const GAP = 3;
/** The balloons above slide out of the way of a new one: about 99% of the way in a third of a second. */
const SLIDE_MS = 75;
const APPEAR_MS = 220;
const LEAVE_MS = 260;
/** A new balloon grows from its tail. */
const SMALLEST = 0.5;
/** One that was read floats away. */
const FLOAT_UP = 10;

type Sheet = { view: Container; height: number; hasName: boolean; hasTail: boolean; ageMs: number };
type Leaving = { view: Container; fromY: number; ageMs: number };

/**
 * What one player said, one balloon over the other: the last is the closest to
 * the head and has the tail, and the name goes on top. Each balloon is the same
 * from when it comes until it leaves, so that whoever looks sees it move.
 */
export class WordStack {
  readonly container = new Container();
  private readonly sheets = new Map<string, Sheet>();
  private leaving: Leaving[] = [];
  private readonly reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** `lines`: the oldest first. */
  show(speaker: string, lines: readonly PlayerLine[]): void {
    const ids = new Set(lines.map(({ id }) => id));
    for (const [id, { view }] of this.sheets) {
      if (ids.has(id)) continue;
      this.sheets.delete(id);
      this.leaving.push({ view, fromY: view.y, ageMs: 0 });
    }
    for (const [i, line] of lines.entries()) this.draw(line, i === 0 ? speaker : null, i === lines.length - 1);
  }

  /** The last balloon is out of sight. */
  get isGone(): boolean {
    return this.sheets.size === 0 && this.leaving.length === 0;
  }

  tick(elapsedMs: number): void {
    // Without motion, everything is already where it ends.
    const deltaMs = this.reducedMotion ? Number.POSITIVE_INFINITY : elapsedMs;
    const step = 1 - Math.exp(-deltaMs / SLIDE_MS);
    let y = 0;
    for (const sheet of [...this.sheets.values()].reverse()) {
      const { view, height } = sheet;
      sheet.ageMs += deltaMs;
      view.y += (y - view.y) * step;
      const shown = easeOut(Math.min(1, sheet.ageMs / APPEAR_MS));
      view.scale.set(SMALLEST + (1 - SMALLEST) * shown);
      view.alpha = shown;
      y -= height + GAP;
    }
    for (const gone of this.leaving) {
      gone.ageMs += deltaMs;
      const way = Math.min(1, gone.ageMs / LEAVE_MS);
      gone.view.y = gone.fromY - FLOAT_UP * easeOut(way);
      gone.view.alpha = 1 - way;
      if (way === 1) gone.view.destroy({ children: true });
    }
    this.leaving = this.leaving.filter(({ ageMs }) => ageMs < LEAVE_MS);
  }

  /** Drawn again only when it gets the name or loses the tail, in the very place where it is. */
  private draw({ id, text }: PlayerLine, speaker: string | null, hasTail: boolean): void {
    const before = this.sheets.get(id);
    const hasName = speaker !== null;
    if (before?.hasName === hasName && before.hasTail === hasTail) return;
    const { view, height } = balloonView(speaker, { text }, hasTail);
    view.y = before?.view.y ?? 0;
    view.alpha = before?.view.alpha ?? 0;
    view.scale.set(before?.view.scale.x ?? SMALLEST);
    before?.view.destroy({ children: true });
    this.container.addChild(view);
    // A known id keeps its place in the map: the order is still the one they were said in.
    this.sheets.set(id, { view, height, hasName, hasTail, ageMs: before?.ageMs ?? 0 });
  }
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;
