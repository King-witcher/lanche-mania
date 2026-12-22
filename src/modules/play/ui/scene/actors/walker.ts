import type { Cell, Point } from "../iso";

export const WALK_SPEED = 2.2;

/** Moves a point through tile centers at a steady speed. */
export class Walker {
  private path: Point[] = [];
  /** Direction of the last step, in tiles; actors turn to it. */
  heading: Point = { x: 0, y: 1 };
  /** Tiles per second. */
  speed = WALK_SPEED;

  constructor(public pos: Point) {}

  walk(cells: Cell[]): void {
    this.path = cells.map((cell) => ({ x: cell.x + 0.5, y: cell.y + 0.5 }));
  }

  get arrived(): boolean {
    return this.path.length === 0;
  }

  /** The tile it is going to, or standing on. */
  get destination(): Cell {
    const last = this.path.at(-1) ?? this.pos;
    return { x: Math.floor(last.x), y: Math.floor(last.y) };
  }

  get cell(): Cell {
    return { x: Math.floor(this.pos.x), y: Math.floor(this.pos.y) };
  }

  step(deltaMs: number): void {
    let budget = (this.speed * deltaMs) / 1000;
    while (budget > 0 && this.path.length > 0) {
      const target = this.path[0];
      const dx = target.x - this.pos.x;
      const dy = target.y - this.pos.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 0) this.heading = { x: dx, y: dy };
      if (distance <= budget) {
        this.pos = target;
        this.path.shift();
        budget -= distance;
      } else {
        this.pos = { x: this.pos.x + (dx / distance) * budget, y: this.pos.y + (dy / distance) * budget };
        budget = 0;
      }
    }
  }
}
