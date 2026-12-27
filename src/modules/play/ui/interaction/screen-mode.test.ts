import type { CafeView, PlacedItemView } from "@/modules/cafe/client";
import type { Rotation } from "@/modules/catalog";
import { describe, expect, it } from "vitest";
import { snapshotWith } from "../guide/snapshot-fixture";
import {
  chairSeat,
  initialPlacement,
  placementAt,
  placementFits,
  replacedIn,
  rotatedInPlace,
  rotatePlacement,
  seatMarks,
  stepBack,
  type Placement,
  type ScreenMode,
} from "./screen-mode";

const placed = (id: string, furnitureKey: string, kind: PlacedItemView["kind"], x: number, y: number, rotation: Rotation = 0): PlacedItemView => ({
  id,
  furnitureKey,
  kind,
  x,
  y,
  rotation,
});

const cafe = (items: PlacedItemView[]): CafeView => ({
  ...snapshotWith({}).cafe,
  items: [placed("c", "balcao_madeira", "counter", 0, 0), ...items],
});

const put = (furnitureKey: string, x: number, y: number, rotation: Rotation = 0, movingItemId: string | null = null): Placement => ({
  furnitureKey,
  x,
  y,
  rotation,
  movingItemId,
});

describe("seats while placing", () => {
  const table = placed("t", "mesa_quadrada", "table", 5, 5);

  it("tells whether a new chair becomes a seat, and why not", () => {
    expect(chairSeat(cafe([table]), put("cadeira_madeira", 4, 5, 90))).toMatchObject({ seat: true });
    expect(chairSeat(cafe([table]), put("cadeira_madeira", 4, 5, 270))).toMatchObject({ problem: "not_facing" });
    expect(chairSeat(cafe([table]), put("cadeira_madeira", 4, 4, 0))).toMatchObject({ problem: "no_table" });
    expect(chairSeat(cafe([table]), put("mesa_quadrada", 0, 9))).toBeNull();
  });

  it("marks the chairs left without the table in hand", () => {
    const chairs = [placed("a", "cadeira_madeira", "chair", 4, 5, 90), placed("b", "cadeira_madeira", "chair", 6, 5, 270)];
    const room = cafe([table, ...chairs]);
    expect(seatMarks(room, null).map(({ isSeat }) => isSeat)).toEqual([true, true]);
    expect(seatMarks(room, put("mesa_quadrada", 0, 9, 0, "t")).map(({ isSeat }) => isSeat)).toEqual([false, false]);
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

describe("dropping a chair on another", () => {
  const old = placed("old", "cadeira_madeira", "chair", 5, 6, 180);
  const room = cafe([placed("t", "mesa_quadrada", "table", 5, 5), old]);

  it("takes its place, turned the same way, and lets go of it when moving on", () => {
    const over = placementAt(room, put("cadeira_gala", 1, 1), { x: 5, y: 6 });
    expect(over).toMatchObject({ x: 5, y: 6, rotation: 180 });
    expect(replacedIn(room, over)?.id).toBe("old");
    expect(placementFits(room, over)).toBe(true);
    expect(placementAt(room, over, { x: 1, y: 1 })).toMatchObject({ rotation: 0 });
  });

  it("still fits when the server gives the piece under it its real id", () => {
    const [table, chair] = [room.items[1], { ...old, id: "unsaved-1" }];
    const over = placementAt(cafe([table, chair]), put("cadeira_gala", 1, 1), { x: 5, y: 6 });
    expect(placementFits(room, over)).toBe(true);
    expect(placementFits(cafe([table]), { ...over, onlyReplacing: true })).toBe(false);
  });

  it("does not happen with an equal chair, nor with one that is only being moved", () => {
    expect(placementFits(room, placementAt(room, put("cadeira_madeira", 1, 1), { x: 5, y: 6 }))).toBe(false);
    const moving = put("cadeira_gala", 1, 1, 0, "mine");
    expect(replacedIn(room, placementAt(room, moving, { x: 5, y: 6 }))).toBeUndefined();
  });

  it("is the only way in when the room is full", () => {
    const start = initialPlacement(room, "cadeira_gala", { onlyReplacing: true });
    expect(replacedIn(room, start)?.id).toBe("old");
    expect(placementFits(room, placementAt(room, start, { x: 1, y: 1 }))).toBe(false);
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

describe("stepBack", () => {
  const tryOn = { kind: "surface", surfaceKey: "piso_xadrez" } as const;

  it("leaves the try-on for what was going on before, with the same piece selected", () => {
    const editing: ScreenMode = { kind: "edit", selectedId: "a" };
    expect(stepBack({ kind: "try-on", tryOn, before: editing })).toBe(editing);
    expect(stepBack({ kind: "try-on", tryOn, before: { kind: "play" } })).toEqual({ kind: "play" });
  });

  it("goes from the piece in hand to the piece selected, then to the editor, then to playing", () => {
    const placement = put("cadeira_madeira", 1, 1, 0, "a");
    const selected = stepBack({ kind: "place", placement, returnTo: "edit", held: false });
    expect(selected).toEqual({ kind: "edit", selectedId: "a" });
    expect(stepBack(selected)).toEqual({ kind: "edit", selectedId: null });
    expect(stepBack(stepBack(selected))).toEqual({ kind: "play" });
  });
});
