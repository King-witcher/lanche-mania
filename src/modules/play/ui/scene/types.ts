/**
 * Contract between React and the imperative Pixi scene. Pixi-free on
 * purpose: React code imports these types without loading pixi.js.
 */
import type { Rotation } from "@/modules/catalog";

export type SceneMode = "play" | "edit" | "place";

export type SceneCell = { x: number; y: number };
/** Canvas CSS pixels, relative to the scene's top-left corner. */
export type ScreenPoint = { x: number; y: number };

export type SceneGhost = { furnitureKey: string; x: number; y: number; rotation: Rotation; valid: boolean };

export type SceneView = {
  mode: SceneMode;
  ghost: SceneGhost | null;
  selectedItemId: string | null;
  /** Item drawn faded because its ghost is being moved around. */
  hiddenItemId: string | null;
};

export type SceneCallbacks = {
  onTileClick: (cell: SceneCell, screen: ScreenPoint) => void;
  onItemClick: (itemId: string, screen: ScreenPoint) => void;
  /** Tile under the pointer while placing (hover on desktop, tap on touch). */
  onPointerTile: (cell: SceneCell | null) => void;
};

export type FloatTone = "good" | "info" | "bad";

/** What React may ask of a live scene. */
export type SceneHandle = {
  floatAtItem: (itemId: string, text: string, tone?: FloatTone) => void;
  fitToScreen: () => void;
};
