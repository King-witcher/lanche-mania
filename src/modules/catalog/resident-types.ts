import type { FurnitureKey, RecipeKey, Rotation } from "./types";

export type ResidentPiece = { key: FurnitureKey; x: number; y: number; rotation: Rotation };

/**
 * A neighbor who looks like any other player, but whose café is part of the
 * game and not of the database (GDD §12): a finished room for the player to
 * look at. It never runs out of food, closes or changes its rating.
 */
export type Resident = {
  /** In the address of the visit, and what picks the front of the café in the city. Always with a hyphen, which no player's username can have. */
  key: string;
  /** A name somebody could have: never the one of a character or of a real player. */
  ownerName: string;
  /** The character they play with, like any player. */
  avatarKey: string;
  cafeName: string;
  /** Everything in the room is unlocked at this level: the player can have one just like it. */
  level: number;
  /** Their lot, among the ones far from the player's café. Never changes, and nobody shares it. */
  address: number;
  /** The room of when the pieces of the style unlock, or one expansion more: some players grow attached to a style. */
  expansionTier: number;
  comfortLevel: number;
  floorKey: string;
  wallKey: string;
  doorKey: string;
  pieces: readonly ResidentPiece[];
  /** What the counters serve, in the order they stand in the room; the stoves cook the same dishes. */
  menu: readonly RecipeKey[];
};
