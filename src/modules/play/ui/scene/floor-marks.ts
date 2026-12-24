import type { Graphics } from "pixi.js";
import { findFurniture } from "@/modules/catalog";
import { FACING, isWallPiece } from "@/modules/cafe/client";
import { ghostColor, SCENE_COLORS } from "./colors";
import { furnitureShape } from "./draw-furniture";
import type { FurniturePlacement } from "./furniture-stance";
import { areaPolygon, tileToWorld } from "./iso";
import type { SceneView } from "./types";
import { wallLine, wallPatch } from "./wall-line";

/** Everything painted on the floor and walls while editing: grid, chairs that count, selection and ghost. */
export function drawFloorMarks(g: Graphics, size: number, view: SceneView, selected: FurniturePlacement | null): void {
  g.clear();
  if (view.mode === "play") return;
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) g.poly(areaPolygon(x, y)).stroke({ width: 1, color: SCENE_COLORS.outline, alpha: 0.18 });
  }
  if (view.ghost && isWallPiece(view.ghost.furnitureKey)) drawWallGrid(g, size);
  for (const { x, y, isSeat } of view.seatMarks) {
    const color = isSeat ? SCENE_COLORS.seatOk : SCENE_COLORS.seatBad;
    g.poly(areaPolygon(x + 0.06, y + 0.06, 0.88, 0.88)).fill({ color, alpha: 0.4 }).stroke({ width: 1.5, color, alpha: 0.9 });
  }
  if (selected) drawPiece(g, selected, SCENE_COLORS.selection);
  if (view.ghost) drawPiece(g, view.ghost, ghostColor(view.ghost));
}

function drawPiece(g: Graphics, piece: FurniturePlacement, color: number): void {
  const patch = furnitureShape(piece)?.patch;
  if (!patch) return;
  g.poly(patch).fill({ color, alpha: 0.4 }).stroke({ width: 3, color });
  if (findFurniture(piece.furnitureKey)?.kind === "chair") drawFacing(g, piece, color);
}

/** Where pictures can hang, tile by tile. */
function drawWallGrid(g: Graphics, size: number): void {
  for (let i = 0; i < size; i++) {
    for (const spot of [{ x: i, y: 0, rotation: 0 }, { x: 0, y: i, rotation: 90 }] as const) {
      g.poly(wallPatch(wallLine(spot, 1))).stroke({ width: 1, color: SCENE_COLORS.outline, alpha: 0.3 });
    }
  }
}

/** An arrow on the tile in front of a chair: where whoever sits there looks. */
function drawFacing(g: Graphics, { x, y, rotation }: FurniturePlacement, color: number): void {
  const ahead = FACING[rotation];
  const side = { x: ahead.y, y: ahead.x };
  const at = (forward: number, sideways: number) => {
    const p = tileToWorld(x + 0.5 + ahead.x * forward + side.x * sideways, y + 0.5 + ahead.y * forward + side.y * sideways);
    return [p.x, p.y];
  };
  g.poly([...at(0.95, 0), ...at(0.62, 0.24), ...at(0.62, -0.24)]).fill(color).stroke({ width: 1.5, color: SCENE_COLORS.outline });
}
