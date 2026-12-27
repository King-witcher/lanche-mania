import { Container, type Text } from "pixi.js";
import { SCENE_COLORS } from "../colors";
import { sceneText } from "../text-style";

const CYCLE_MS = 3_600;
const LETTERS = 3;
/** From beside the head, up and to the right, growing on the way. */
const DRIFT = { fromX: 7, fromY: 9, x: 24, y: -25 };
const SIZE = { from: 0.5, to: 1 };

/** "z z z" rising from the head of a player nobody is playing. Its origin is right over the head. */
export class SleepSign {
  readonly container = new Container();
  private readonly letters: readonly Text[];
  private elapsedMs = 0;

  constructor() {
    this.letters = Array.from({ length: LETTERS }, () => {
      const letter = sceneText("z", 15, SCENE_COLORS.cream);
      letter.style.stroke = { color: SCENE_COLORS.text, width: 3, join: "round" };
      letter.resolution = 4;
      return this.container.addChild(letter);
    });
    this.tick(0);
  }

  tick(deltaMs: number): void {
    this.elapsedMs = (this.elapsedMs + deltaMs) % CYCLE_MS;
    for (const [i, letter] of this.letters.entries()) {
      const way = (this.elapsedMs / CYCLE_MS + i / LETTERS) % 1;
      letter.position.set(DRIFT.fromX + DRIFT.x * way + Math.sin(way * Math.PI * 2) * 1.5, DRIFT.fromY + DRIFT.y * way);
      letter.scale.set(SIZE.from + (SIZE.to - SIZE.from) * way);
      // In and out softly: it never blinks.
      letter.alpha = Math.min(1, way * 5, (1 - way) * 3);
    }
  }
}
