import { Container, Graphics, type Rectangle, Sprite } from "pixi.js";
import { SCENE_COLORS } from "../colors";
import type { Point } from "../iso";
import { isOnSprite, outlineSprite, spriteTexture } from "../sprites";
import { sceneText } from "../text-style";
import type { SceneNeighbor } from "../types";
import { BACKDROP_SPRITE_SCALE, neighborArtFor } from "./backdrop-art";
import type { Prop } from "./city-props";
import { placeBuilding } from "./place-props";

type CafeView = { neighbor: SceneNeighbor; building: Sprite; plate: Container; bounds: Rectangle; outline: Sprite | null };

const NAME_LENGTH = 14;
/** Plates grow as the camera moves away, up to this much, so names stay readable. */
const PLATE = { readableZoom: 0.95, maxScale: 2 };

/** The neighbors' cafés in the city: the only buildings with a name, and the only ones to click. */
export class NeighborCafes {
  private views: CafeView[] = [];
  private hoveredId: string | null = null;
  private plateScale = 1;

  constructor(
    private readonly street: Container,
    private readonly plates: Container,
  ) {}

  draw(neighbors: readonly SceneNeighbor[], lots: readonly Prop[]): void {
    this.clear();
    for (const neighbor of neighbors) {
      const lot = lots[neighbor.lot];
      const texture = spriteTexture(neighborArtFor(neighbor.id));
      if (!lot || !texture) continue;
      const building = new Sprite({ texture, anchor: { x: 0.5, y: 1 }, scale: BACKDROP_SPRITE_SCALE });
      placeBuilding(building, lot);
      this.street.addChild(building);
      const plate = plateOf(neighbor);
      plate.position.set(building.x, building.y - building.height - 2);
      plate.scale.set(this.plateScale);
      this.plates.addChild(plate);
      this.views.push({ neighbor, building, plate, bounds: plate.getLocalBounds().rectangle.clone(), outline: null });
    }
  }

  at(point: Point): string | null {
    const isOnPlate = ({ plate, bounds }: CafeView) =>
      bounds.contains((point.x - plate.x) / plate.scale.x, (point.y - plate.y) / plate.scale.y);
    const plate = this.views.find(isOnPlate);
    if (plate) return plate.neighbor.id;
    // Each building covers a corner of the one behind it.
    const hit = this.views.filter(({ building }) => isOnSprite(building, point));
    return hit.sort((a, b) => b.building.zIndex - a.building.zIndex)[0]?.neighbor.id ?? null;
  }

  setHovered(id: string | null): void {
    if (id === this.hoveredId) return;
    this.hoveredId = id;
    for (const view of this.views) {
      view.outline?.destroy();
      view.outline = null;
      if (view.neighbor.id !== id) continue;
      view.outline = outlineSprite(view.building, SCENE_COLORS.hover);
      if (!view.outline) continue;
      view.outline.zIndex = view.building.zIndex - 0.5;
      this.street.addChild(view.outline);
    }
  }

  tick(zoom: number): void {
    const scale = Math.min(PLATE.maxScale, Math.max(1, PLATE.readableZoom / zoom));
    if (scale === this.plateScale) return;
    this.plateScale = scale;
    for (const { plate } of this.views) plate.scale.set(scale);
  }

  private clear(): void {
    this.setHovered(null);
    for (const { building, plate } of this.views) {
      building.destroy();
      plate.destroy({ children: true });
    }
    this.views = [];
  }
}

/** Without its art a neighbor cannot be drawn: the ordinary building should stay. */
export const hasCafeArt = ({ id }: SceneNeighbor) => spriteTexture(neighborArtFor(id)) !== null;

/** Name and level on a paper sign, standing on its bottom center. */
function plateOf({ name, level, favorite, home }: SceneNeighbor): Container {
  const title = sceneText(shorten(name), 14);
  const detail = sceneText(home ? "Voltar para casa" : `Nível ${level}`, 10);
  const star = favorite ? sceneText("★", 15, SCENE_COLORS.barFill) : null;
  const starWidth = star ? star.width + 3 : 0;
  const width = Math.max(title.width + starWidth, detail.width) + 18;
  const height = 36;
  title.position.set(starWidth / 2, -height + 12);
  star?.position.set(-title.width / 2 - 1.5, -height + 11);
  detail.position.set(0, -10);
  const paper = new Graphics()
    .roundRect(-width / 2, -height, width, height, 8)
    .fill(SCENE_COLORS.cream)
    .stroke({ width: 2, color: SCENE_COLORS.text });
  const plate = new Container();
  plate.addChild(paper, title, detail, ...(star ? [star] : []));
  return plate;
}

const shorten = (name: string) => (name.length > NAME_LENGTH ? `${name.slice(0, NAME_LENGTH - 1).trimEnd()}…` : name);
