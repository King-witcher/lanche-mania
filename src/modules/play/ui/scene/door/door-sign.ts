import { Container, Graphics } from "pixi.js";
import { SCENE_COLORS } from "../colors";
import { tileToWorld, type Cell, type Point } from "../iso";
import { sceneText } from "../text-style";
import { FRAME } from "./door-shape";

const WIDTH = 66;
const HEIGHT = 20;
const ABOVE_FRAME = 4;

/** "Fechado" over the door of a closed café, in the style of the stoves' bubbles. */
export class DoorSign {
  readonly container = new Container({ visible: false, eventMode: "none" });

  constructor() {
    const pill = new Graphics()
      .roundRect(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT, HEIGHT / 2)
      .fill(SCENE_COLORS.terracotta)
      .stroke({ width: 2, color: SCENE_COLORS.text });
    this.container.addChild(pill, sceneText("Fechado", 12, 0xffffff));
  }

  /** Clicking it is clicking the door. */
  contains(point: Point): boolean {
    const { x, y, visible } = this.container;
    return visible && Math.abs(point.x - x) <= WIDTH / 2 && Math.abs(point.y - y) <= HEIGHT / 2;
  }

  place(door: Cell): void {
    const { x, y } = tileToWorld(0, door.y + 0.5);
    this.container.position.set(x, y - FRAME.height - ABOVE_FRAME - HEIGHT / 2);
  }
}
