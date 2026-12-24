import type { Resident } from "../../resident-types";
import { at, each, tableForFour } from "./place";

const SET = { table: "mesa_classica", chair: "cadeira_classica" };

/** A palace with a banquet table in the middle: marble, red velvet and gold. */
export const BALLROOM: Resident = {
  key: "eduardo-antunes",
  ownerName: "Eduardo Antunes",
  avatarKey: "breno",
  cafeName: "Casa Antunes",
  level: 46,
  address: 2,
  expansionTier: 5,
  comfortLevel: 2,
  floorKey: "piso_marmore",
  wallKey: "parede_palacio",
  doorKey: "porta_palacio",
  menu: ["cartola", "paella", "file_ao_molho_madeira", "floresta_negra", "galinhada", "torta_holandesa", "nhoque_da_sorte"],
  pieces: [
    // The open kitchen, along the right wall.
    ...each("fogao_gala", [
      [11, 0],
      [12, 0],
      [13, 0],
      [14, 0],
      [15, 0],
      [16, 0],
      [17, 0],
      [18, 0],
    ]),
    ...each("balcao_classico", [
      [11, 2],
      [12, 2],
      [13, 2],
      [14, 2],
      [15, 2],
      [16, 2],
      [17, 2],
    ]),
    // The banquet table, between four golden cups.
    ...each(SET.table, [
      [8, 9],
      [9, 9],
      [10, 9],
      [11, 9],
    ]),
    ...each(
      SET.chair,
      [
        [8, 8],
        [9, 8],
        [10, 8],
        [11, 8],
      ],
      0,
    ),
    ...each(
      SET.chair,
      [
        [8, 10],
        [9, 10],
        [10, 10],
        [11, 10],
      ],
      180,
    ),
    at(SET.chair, 7, 9, 90),
    at(SET.chair, 12, 9, 270),
    ...each("xicara_ouro", [
      [6, 7],
      [13, 7],
      [6, 11],
      [13, 11],
    ]),
    // Tables all around it.
    ...[4, 8].flatMap((x) => tableForFour(SET, x, 4)),
    ...tableForFour(SET, 3, 9),
    ...[4, 8, 12, 16].flatMap((x) => tableForFour(SET, x, 15)),
    ...[6, 10].flatMap((y) => tableForFour(SET, 16, y)),
    // The music corner.
    at("relogio_pendulo", 0, 0),
    at("piano_armario", 0, 2, 90),
    at("cafeteira_cobre", 10, 0),
    ...each("vaso_planta", [
      [0, 1],
      [0, 4],
      [0, 13],
      [0, 16],
      [19, 0],
      [19, 4],
      [19, 19],
      [2, 0],
      [6, 0],
    ]),
    ...each("espelho_gala", [
      [2, 0],
      [6, 0],
    ]),
    ...each("arandela_latao", [
      [4, 0],
      [8, 0],
      [19, 0],
    ]),
    at("relogio_sol", 10, 0),
    ...each(
      "espelho_gala",
      [
        [0, 7],
        [0, 10],
        [0, 13],
      ],
      90,
    ),
    ...each(
      "arandela_latao",
      [
        [0, 5],
        [0, 8],
        [0, 12],
        [0, 15],
      ],
      90,
    ),
  ],
};
