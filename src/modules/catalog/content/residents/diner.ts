import type { Resident } from "../../resident-types";
import { at, each, tableForFour, tableForTwo } from "./place";

const SET = { table: "mesa_retro", chair: "cadeira_retro" };

/** A fifties diner, all of it Retrô but the plants: booths under the neon, chrome and a jukebox at each end. */
export const DINER: Resident = {
  key: "thiago-farias",
  ownerName: "Thiago Farias",
  avatarKey: "caique",
  cafeName: "Neon 58",
  level: 18,
  address: 4,
  expansionTier: 3,
  comfortLevel: 0,
  floorKey: "piso_xadrez_miudo_grafite",
  wallKey: "parede_listrada",
  doorKey: "porta_retro",
  menu: ["milk_shake", "x_salada", "pizza", "bolo_de_chocolate", "estrogonofe", "torta_de_limao"],
  pieces: [
    // The kitchen, along the left wall.
    ...each("fogao_retro", [[0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7]], 90),
    ...each("balcao_retro", [[2, 2], [2, 3], [2, 4], [2, 5], [2, 6], [2, 7]], 90),
    at("letreiro_xicara", 0, 4, 90),
    ...each("relogio_retro", [[0, 1], [0, 8], [0, 11]], 90),
    // Booths back to back, under the neon.
    ...[5, 8, 11, 14].flatMap((x) => tableForTwo(SET, x, 1)),
    ...each("letreiro_xicara", [[4, 0], [10, 0]]),
    ...each("relogio_retro", [[8, 0], [14, 0]]),
    at("jukebox", 2, 0),
    at("jukebox", 0, 10, 90),
    // The rest of the floor, in two rows.
    ...[7, 12].flatMap((y) => [6, 10, 14].flatMap((x) => tableForFour(SET, x, y))),
    ...each("vaso_planta", [[0, 0], [0, 12], [0, 15], [15, 4], [4, 15], [8, 15], [12, 15], [15, 15]]),
  ],
};
