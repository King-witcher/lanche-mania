import { Container, Graphics, Sprite } from "pixi.js";
import { areaPolygon, tileToWorld } from "../iso";
import { spriteTexture } from "../sprites";
import { BACKDROP_SPRITE_SCALE, CAR_ART } from "./backdrop-art";
import { BACKDROP_COLORS as C } from "./colors";
import { CAR_LENGTH, CAR_WIDTH, positionOn, type Lane } from "./lanes";
import { zIndexAt } from "./place-props";
import type { Car, Traffic } from "./traffic";

const FADE_IN_MS = 500;

/** Keeps one sprite per car, sorted among everything else that stands on the street. */
export class CarLayer {
  private readonly views = new Map<Car, Container>();

  constructor(private readonly street: Container) {}

  update(traffic: Traffic, deltaMs: number): void {
    const present = new Set<Car>();
    for (const { car, lane } of traffic.cars) {
      present.add(car);
      const view = this.views.get(car) ?? this.addView(car, lane);
      const { x, y } = positionOn(lane, car.s);
      const at = tileToWorld(x, y);
      view.position.set(at.x, at.y);
      if (view.alpha < 1) view.alpha = Math.min(1, view.alpha + deltaMs / FADE_IN_MS);
      // In half tiles, so the street is only sorted again when a car really passes something;
      // a bit back, so people at the curb are in front of the whole length of the car.
      const depth = Math.round(zIndexAt(x - 0.3, y - 0.3) / 5) * 5;
      if (view.zIndex !== depth) view.zIndex = depth;
    }
    for (const [car, view] of this.views) {
      if (present.has(car)) continue;
      view.destroy({ children: true });
      this.views.delete(car);
    }
  }

  clear(): void {
    for (const view of this.views.values()) view.destroy({ children: true });
    this.views.clear();
  }

  private addView(car: Car, lane: Lane): Container {
    const [width, depth] = lane.axis === "x" ? [CAR_LENGTH, CAR_WIDTH] : [CAR_WIDTH, CAR_LENGTH];
    // A car called by a customer may start in sight: it fades in instead of popping up.
    const view = new Container({ alpha: 0 });
    view.addChild(new Graphics().poly(areaPolygon(-width / 2, -depth / 2, width, depth)).fill({ color: C.shadow, alpha: 0.2 }));
    const art = CAR_ART[car.model];
    const texture = spriteTexture(lane.direction === 1 ? art.front : art.back);
    if (texture) {
      const sprite = new Sprite({ texture, anchor: { x: 0.5, y: 1 }, scale: BACKDROP_SPRITE_SCALE });
      if (lane.axis === "x") sprite.scale.x *= -1;
      sprite.y = tileToWorld(width / 2, depth / 2).y;
      view.addChild(sprite);
    }
    this.street.addChild(view);
    this.views.set(car, view);
    return view;
  }
}
