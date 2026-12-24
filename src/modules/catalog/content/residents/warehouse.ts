import type { Resident } from "../../resident-types";
import { at, each, longTable, tableForFour } from "./place";

const SET = { table: "mesa_industrial", chair: "cadeira_industrial" };

/** An old warehouse, all of it Industrial but the plants: the kitchen in the middle of the floor, with long shared tables around it. */
export const WAREHOUSE: Resident = {
  key: "leonardo-vieira",
  ownerName: "Leonardo Vieira",
  avatarKey: "gustavo",
  cafeName: "Galpão da Estação",
  level: 22,
  address: 6,
  expansionTier: 3,
  comfortLevel: 0,
  floorKey: "piso_cimento",
  wallKey: "parede_tijolo",
  doorKey: "porta_industrial",
  menu: ["picanha_na_chapa", "baiao_de_dois", "mate_gelado", "churros", "pizza"],
  pieces: [
    // The kitchen, an island everybody sits around.
    ...each("fogao_industrial", [[6, 6], [7, 6], [8, 6], [9, 6], [10, 6]]),
    ...each("balcao_industrial", [[6, 8], [7, 8], [8, 8], [9, 8], [10, 8]]),
    // Long tables along the back and the front.
    ...[3, 8, 13].flatMap((x) => longTable(SET, x, 2, 2)),
    ...[5, 10].flatMap((x) => longTable(SET, x, 12, 2)),
    ...tableForFour(SET, 13, 7),
    // Pipes on the bricks, and spotlights on the floor.
    ...each("prateleira_canos", [[3, 0], [8, 0], [13, 0]]),
    at("prateleira_canos", 0, 2, 90),
    ...each("lousa_cardapio", [[0, 6], [0, 10]], 90),
    ...each("refletor_tripe", [[4, 6], [12, 10], [0, 9], [15, 15]]),
    ...each("vaso_planta", [[0, 0], [15, 0], [0, 5], [0, 12], [0, 15], [15, 5], [15, 10], [4, 15], [10, 15]]),
  ],
};
