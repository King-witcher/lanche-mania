import type { CafeView, PlacedItemView } from "@/modules/cafe/client";
import type { Rotation } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { initialPlacement, placementAt, rotatedInPlace, rotatePlacement, seatPreview, type Placement } from "./screen-mode";

const placed = (id: string, furnitureKey: string, kind: PlacedItemView["kind"], x: number, y: number, rotation: Rotation = 0): PlacedItemView => ({
  id,
  furnitureKey,
  kind,
  x,
  y,
  rotation,
});

const cafe = (items: PlacedItemView[]): CafeView => ({
  tier: 0,
  size: 10,
  floorKey: "",
  wallKey: "",
  doorKey: "",
  ownedSurfaceKeys: [],
  stored: [],
  items: [placed("c", "balcao_madeira", "counter", 0, 0), ...items],
  seats: 0,
  decorScore: 0,
  matchPoints: 0,
});

const put = (furnitureKey: string, x: number, y: number, rotation: Rotation = 0, movingItemId: string | null = null): Placement => ({
  furnitureKey,
  x,
  y,
  rotation,
  movingItemId,
});

describe("seatPreview", () => {
  const table = placed("t", "mesa_quadrada", "table", 5, 5);

  it("tells whether a new chair becomes a seat, and why not", () => {
    expect(seatPreview(cafe([table]), put("cadeira_madeira", 4, 5, 90))?.chair).toMatchObject({ seat: true });
    expect(seatPreview(cafe([table]), put("cadeira_madeira", 4, 5, 270))?.chair).toMatchObject({ problem: "not_facing" });
    expect(seatPreview(cafe([table]), put("cadeira_madeira", 4, 4, 0))?.chair).toMatchObject({ problem: "no_table" });
  });

  it("counts the seats a table move loses", () => {
    const chairs = [placed("a", "cadeira_madeira", "chair", 4, 5, 90), placed("b", "cadeira_madeira", "chair", 6, 5, 270)];
    expect(seatPreview(cafe([table, ...chairs]), put("mesa_quadrada", 0, 9, 0, "t"))).toMatchObject({ othersChange: -2 });
  });

  it("does not count a moved chair as a loss elsewhere", () => {
    const chair = placed("a", "cadeira_madeira", "chair", 4, 5, 90);
    expect(seatPreview(cafe([table, chair]), put("cadeira_madeira", 6, 5, 270, "a"))).toMatchObject({ othersChange: 0, chair: { seat: true } });
  });
});

describe("placementAt", () => {
  const table = placed("t", "mesa_quadrada", "table", 5, 5);
  const chair = put("cadeira_madeira", 1, 1);

  it("turns a chair to the table it lands next to", () => {
    expect(placementAt(cafe([table]), chair, { x: 4, y: 5 }).rotation).toBe(90);
    expect(placementAt(cafe([table]), chair, { x: 5, y: 6 }).rotation).toBe(180);
  });

  it("turns back when the chair only passed by a table", () => {
    const passing = placementAt(cafe([table]), chair, { x: 4, y: 5 });
    expect(placementAt(cafe([table]), passing, { x: 1, y: 1 }).rotation).toBe(0);
  });

  it("respects a rotation chosen by hand", () => {
    const turned = rotatePlacement(cafe([table]), chair);
    expect(placementAt(cafe([table]), turned, { x: 5, y: 6 }).rotation).toBe(90);
  });
});

describe("rotatedInPlace", () => {
  const shelf = placed("s", "estante_livros", "decor", 5, 5);

  it("keeps the corner when it fits", () => {
    expect(rotatedInPlace(cafe([shelf]), shelf)).toMatchObject({ x: 5, y: 5, rotation: 90 });
  });

  it("pivots around its own tiles when the corner is blocked, or gives up", () => {
    const below = placed("b", "vaso_planta", "decor", 5, 6);
    expect(rotatedInPlace(cafe([shelf, below]), shelf)).toMatchObject({ x: 5, y: 4, rotation: 90 });
    const around = [[5, 6], [6, 6], [5, 4], [6, 4]].map(([x, y], i) => placed(`v${i}`, "vaso_planta", "decor", x, y));
    expect(rotatedInPlace(cafe([shelf, ...around]), shelf)).toBeNull();
  });
});

describe("wall pieces", () => {
  const picture = placed("p", "quadro_paisagem", "wall_decor", 4, 0);

  it("start on the free stretch of wall closest to the last one", () => {
    expect(initialPlacement(cafe([]), "quadro_paisagem")).toMatchObject({ x: 5, y: 0, rotation: 0 });
    expect(initialPlacement(cafe([picture]), "quadro_paisagem", { near: { x: 4, y: 0 } })).toMatchObject({ y: 0, rotation: 0 });
  });

  it("offer the next copy on the same wall when both are as close", () => {
    const left = placed("p", "quadro_paisagem", "wall_decor", 0, 2, 90);
    expect(initialPlacement(cafe([left]), "quadro_paisagem", { near: { x: 0, y: 2 }, rotation: 90 })).toMatchObject({ x: 0, rotation: 90 });
  });

  it("follow the pointer from one wall to the other", () => {
    const moving = put("quadro_paisagem", 4, 0);
    expect(placementAt(cafe([]), moving, { x: 0, y: 3 }, 90)).toMatchObject({ x: 0, y: 3, rotation: 90 });
    expect(rotatePlacement(cafe([]), moving)).toMatchObject({ x: 0, y: 4, rotation: 90 });
  });

  it("change walls to the closest free stretch, away from the door", () => {
    const nearDoor = placed("p", "quadro_paisagem", "wall_decor", 7, 0);
    expect(rotatedInPlace(cafe([nearDoor]), nearDoor)).toMatchObject({ x: 0, y: 6, rotation: 90 });
  });
});
