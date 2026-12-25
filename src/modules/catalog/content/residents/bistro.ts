import type { Resident } from "../../resident-types";
import { at, each, tableForFour, tableForTwo } from "./place";

const SET = { table: "mesa_marmore", chair: "cadeira_estofada_verde" };

/** Books, a piano and marble tables, in green and brass. */
export const BISTRO: Resident = {
  key: "luiza-prado",
  ownerName: "Luiza Prado",
  avatarKey: "malu",
  cafeName: "Bistrô Entrelinhas",
  level: 26,
  address: 0,
  expansionTier: 3,
  comfortLevel: 0,
  floorKey: "piso_taco",
  wallKey: "parede_boiserie_salvia",
  doorKey: "porta_vitral",
  menu: ["torta_de_limao", "quindim", "picanha_na_chapa", "estrogonofe", "bobo_de_camarao"],
  pieces: [
    // The open kitchen, along the right wall.
    ...each("fogao_esmaltado", [
      [9, 0],
      [10, 0],
      [11, 0],
      [12, 0],
      [13, 0],
      [14, 0],
    ]),
    ...each("balcao_marmore", [
      [9, 2],
      [10, 2],
      [11, 2],
      [12, 2],
      [13, 2],
    ]),
    at("cafeteira_cobre", 8, 0),
    // The library, in the back corner.
    at("relogio_pendulo", 0, 0),
    at("estante_livros", 1, 0),
    at("luminaria_piso", 3, 0),
    at("estante_livros", 4, 0),
    at("piano_armario", 0, 3, 90),
    ...tableForTwo(SET, 3, 3),
    // Tables for two along the wall of mirrors.
    ...[7, 9, 11].flatMap((y) => tableForTwo(SET, 2, y)),
    // The big table, in the middle of the room.
    ...each(SET.table, [
      [7, 8],
      [8, 8],
    ]),
    ...each(
      SET.chair,
      [
        [7, 7],
        [8, 7],
      ],
      0,
    ),
    ...each(
      SET.chair,
      [
        [7, 9],
        [8, 9],
      ],
      180,
    ),
    at(SET.chair, 6, 8, 90),
    at(SET.chair, 9, 8, 270),
    ...tableForFour(SET, 7, 4),
    ...[6, 10, 14].flatMap((y) => tableForFour(SET, 13, y)),
    ...[5, 9].flatMap((x) => tableForFour(SET, x, 13)),
    ...each("vaso_planta", [
      [0, 2],
      [0, 5],
      [0, 12],
      [0, 15],
      [15, 0],
      [15, 4],
      [15, 8],
      [15, 12],
    ]),
    at("quadro_paisagem", 1, 0),
    at("quadro_paisagem", 4, 0),
    ...each("arandela_latao", [
      [3, 0],
      [7, 0],
      [15, 0],
    ]),
    ...each(
      "espelho_arco",
      [
        [0, 7],
        [0, 9],
        [0, 11],
      ],
      90,
    ),
    ...each(
      "arandela_latao",
      [
        [0, 2],
        [0, 5],
        [0, 8],
        [0, 10],
        [0, 12],
      ],
      90,
    ),
  ],
};
