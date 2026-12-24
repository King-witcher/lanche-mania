import { Container, Graphics, type Sprite } from "pixi.js";
import type { WorldBounds } from "../camera";
import type { Point } from "../iso";
import type { SceneNeighbor } from "../types";
import { type CarModel, MINIBUS_MODELS, RIDE_MODELS } from "./backdrop-art";
import { cafeLots, yardOf } from "./cafe-lots";
import { CarLayer } from "./car-layer";
import { planCity, type City } from "./city-plan";
import { cityProps } from "./city-props";
import { drawFoundation, drawGround, drawYards } from "./draw-ground";
import { cityLanes, doorStop, type Lane } from "./lanes";
import { hasCafeArt, NeighborCafes } from "./neighbor-cafes";
import { placeProps } from "./place-props";
import { Traffic, type Ride } from "./traffic";

/** What customers use of the city: a place to walk on and cars to come and go. */
export type Street = {
  /** Sorted by depth in tiles × 10, like the room's objects. It is drawn behind the room. */
  layer: Container;
  /** A vehicle that stops by the café's door; null when none can come. */
  hail: (purpose: RidePurpose) => Ride | null;
};

/** `leaveTogether`: one that takes the whole line. */
type RidePurpose = "arrive" | "leave" | "leaveTogether";

/** Customers arrive in any of the cars already on the street. */
const MODELS_FOR: Record<RidePurpose, readonly CarModel[] | undefined> = {
  arrive: undefined,
  leave: RIDE_MODELS,
  leaveTogether: MINIBUS_MODELS,
};

/** The city around the café. Pure scenery, except for the neighbors' cafés: those can be clicked. */
export class Backdrop implements Street {
  readonly container = new Container();
  /** Its own render group: cars moving here do not touch the rest of the scene. */
  readonly layer = new Container({ sortableChildren: true, isRenderGroup: true });
  /** Marks on the café's own ground: over the paving, under whatever stands on it. */
  readonly marks = new Container();
  private readonly ground = new Graphics();
  private readonly yards = new Graphics();
  private readonly shadows = new Graphics();
  private readonly flat = new Container();
  private readonly foundation = new Graphics();
  private readonly cars = new CarLayer(this.layer);
  private readonly plates = new Container();
  private readonly cafes = new NeighborCafes(this.layer, this.plates);
  private city: City | null = null;
  private neighbors: readonly SceneNeighbor[] = [];
  private neighborsKey = "[]";
  private props: Sprite[] = [];
  private traffic: Traffic | null = null;
  private stop: { lane: Lane; stopAt: number } | null = null;

  constructor() {
    this.container.addChild(this.ground, this.yards, this.shadows, this.flat, this.marks, this.layer, this.foundation, this.plates);
  }

  /** Who lives across the street. Cheap to repeat: it redraws only when somebody changed. */
  setNeighbors(neighbors: readonly SceneNeighbor[]): void {
    const key = JSON.stringify(neighbors);
    if (key === this.neighborsKey) return;
    this.neighborsKey = key;
    this.neighbors = neighbors;
    this.placeScenery();
  }

  /** The neighbor whose café is under a world point. */
  neighborAt = (point: Point): string | null => this.cafes.at(point);

  setHoveredNeighbor = (id: string | null): void => this.cafes.setHovered(id);

  /** Returns what the camera may show. */
  draw(size: number, doorY: number): WorldBounds {
    const city = planCity(size, doorY);
    this.city = city;
    drawGround(this.ground, city);
    drawFoundation(this.foundation, size);
    this.placeScenery();
    this.cars.clear();
    const lanes = cityLanes(city);
    this.traffic = new Traffic(lanes);
    this.stop = doorStop(city, lanes);
    return city.view;
  }

  hail = (purpose: RidePurpose): Ride | null => {
    if (!this.stop || !this.traffic) return null;
    return this.traffic.hail(this.stop.lane, this.stop.stopAt, MODELS_FOR[purpose]);
  };

  tick(deltaMs: number, zoom: number): void {
    this.cafes.tick(zoom);
    if (!this.traffic) return;
    this.traffic.step(deltaMs);
    this.cars.update(this.traffic, deltaMs);
  }

  private placeScenery(): void {
    if (!this.city) return;
    const lots = cafeLots(this.city);
    const taken = this.neighbors.filter(hasCafeArt).flatMap(({ lot }) => lots[lot] ?? []);
    drawYards(this.yards, taken.map(yardOf));
    for (const sprite of this.props) sprite.destroy();
    this.props = placeProps({ flat: this.flat, standing: this.layer, shadows: this.shadows }, cityProps(this.city, taken));
    this.cafes.draw(this.neighbors, lots);
  }
}
