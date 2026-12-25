import { Container, Graphics } from "pixi.js";
import { SCENE_COLORS } from "../colors";
import { tileToWorld, type Cell, type Point } from "../iso";
import { sceneText } from "../text-style";
import { FRAME } from "./door-shape";

const WIDTH = 66;
const HEIGHT = 20;
const ABOVE_FRAME = 4;

/** Over the door while there is nothing to eat, so whoever looks understands why nobody comes. In the style of the stoves' bubbles. */
export class DoorSign {
  readonly container = new Container({ eventMode: "none", visible: false });

  constructor() {
    const shape = new Graphics()
      .roundRect(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT, HEIGHT / 2)
      .fill(SCENE_COLORS.terracotta)
      .stroke({ width: 2, color: SCENE_COLORS.text });
    this.container.addChild(shape, sceneText("Já volto", 12, 0xffffff));
  }

  show(visible: boolean): void {
    this.container.visible = visible;
  }

  /** Its top edge, in the world, while it is up. */
  get top(): number | null {
    return this.container.visible ? this.container.y - HEIGHT / 2 : null;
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
