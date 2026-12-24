import type { FurnitureKey, Rotation } from "../types";

/** What a brand-new player receives. Coordinates are tiles on a 10x10 grid. */
export const STARTING_STATE = {
  coins: 5_000,
  premium: 5,
  reputation: 50,
  waiters: 1,
  floorKey: "piso_madeira",
  wallKey: "parede_creme",
  doorKey: "porta_simples",
  furniture: [
    { key: "fogao_simples", x: 0, y: 0, rotation: 0 },
    { key: "fogao_simples", x: 1, y: 0, rotation: 0 },
    // Two counters: the second dish of the tutorial must not wait for the first to sell out.
    { key: "balcao_madeira", x: 3, y: 0, rotation: 0 },
    { key: "balcao_madeira", x: 4, y: 0, rotation: 0 },
    { key: "mesa_quadrada", x: 3, y: 5, rotation: 0 },
    { key: "cadeira_madeira", x: 2, y: 5, rotation: 90 },
    { key: "cadeira_madeira", x: 4, y: 5, rotation: 270 },
    { key: "mesa_quadrada", x: 7, y: 5, rotation: 0 },
    { key: "cadeira_madeira", x: 6, y: 5, rotation: 90 },
    { key: "cadeira_madeira", x: 8, y: 5, rotation: 270 },
    { key: "vaso_planta", x: 9, y: 0, rotation: 0 },
  ] satisfies { key: FurnitureKey; x: number; y: number; rotation: Rotation }[],
} as const;
