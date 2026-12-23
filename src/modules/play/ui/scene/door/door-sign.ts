import { Container, Graphics } from "pixi.js";
import type { Opening } from "@/modules/dining/client";
import { SCENE_COLORS } from "../colors";
import { tileToWorld, type Cell, type Point } from "../iso";
import { sceneText } from "../text-style";
import { FRAME } from "./door-shape";

const HEIGHT = 20;
const ABOVE_FRAME = 4;
/** Whoever waits outside has their name right over the sign: this much lower, the two never touch. */
const BELOW_NAME = 9;

/** Over the door of a café that is closed, or set to close when the food runs out, in the style of the stoves' bubbles. */
export class DoorSign {
  readonly container = new Container({ eventMode: "none" });
  private readonly closed = pill("Fechado", 66, SCENE_COLORS.terracotta, 0xffffff);
  private readonly closing = pill("Fecha ao acabar", 116, SCENE_COLORS.cream, SCENE_COLORS.text);

  private restingY = 0;

  constructor() {
    this.container.addChild(this.closed.view, this.closing.view);
  }

  show({ isOpen, closesWhenEmpty }: Opening): void {
    this.closed.view.visible = !isOpen;
    this.closing.view.visible = isOpen && closesWhenEmpty;
  }

  /** Clicking it is clicking the door. */
  contains(point: Point): boolean {
    const shown = [this.closed, this.closing].find(({ view }) => view.visible);
    const { x, y } = this.container;
    return shown !== undefined && Math.abs(point.x - x) <= shown.width / 2 && Math.abs(point.y - y) <= HEIGHT / 2;
  }

  place(door: Cell): void {
    const { x, y } = tileToWorld(0, door.y + 0.5);
    this.restingY = y - FRAME.height - ABOVE_FRAME - HEIGHT / 2;
    this.container.position.set(x, this.restingY);
  }

  makeRoomForName(isSomeoneWaiting: boolean): void {
    this.container.y = this.restingY + (isSomeoneWaiting ? BELOW_NAME : 0);
  }
}

function pill(text: string, width: number, fill: number, textColor: number) {
  const view = new Container({ visible: false });
  const shape = new Graphics()
    .roundRect(-width / 2, -HEIGHT / 2, width, HEIGHT, HEIGHT / 2)
    .fill(fill)
    .stroke({ width: 2, color: SCENE_COLORS.text });
  view.addChild(shape, sceneText(text, 12, textColor));
  return { view, width };
}
