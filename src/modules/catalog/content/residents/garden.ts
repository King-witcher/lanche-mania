import type { Resident } from "../../resident-types";
import { at, each, tableForFour } from "./place";

const SET = { table: "mesa_jardim", chair: "cadeira_jardim" };

/** A patio under the ipês: wicker chairs around a fountain, with plants everywhere. */
export const GARDEN: Resident = {
  key: "camila-tavares",
  ownerName: "Camila Tavares",
  avatarKey: "oksana",
  cafeName: "Quintal dos Ipês",
  level: 33,
  address: 1,
  expansionTier: 4,
  comfortLevel: 7,
  floorKey: "piso_lajota_areia",
  wallKey: "parede_ipes",
  doorKey: "porta_jardim",
  menu: ["limonada_suica", "bolo_de_festa", "salmao_ao_maracuja", "petit_gateau", "camarao_na_moranga", "escondidinho"],
  pieces: [
    // The open kitchen, along the right wall.
    ...each("fogao_esmaltado", [
      [10, 0],
      [11, 0],
      [12, 0],
      [13, 0],
      [14, 0],
      [15, 0],
      [16, 0],
    ]),
    ...each("balcao_marmore", [
      [10, 2],
      [11, 2],
      [12, 2],
      [13, 2],
      [14, 2],
      [15, 2],
    ]),
    at("cafeteira_cobre", 9, 0),
    // The fountain, in the middle of its own flower bed.
    at("fonte_pedra", 8, 8),
    ...each("vaso_planta", [
      [7, 7],
      [10, 7],
      [7, 10],
      [10, 10],
    ]),
    // Tables all around it.
    ...[4, 8].flatMap((x) => tableForFour(SET, x, 4)),
    ...tableForFour(SET, 4, 9),
    ...[5, 9].flatMap((x) => tableForFour(SET, x, 14)),
    ...[6, 10, 14].flatMap((y) => tableForFour(SET, 14, y)),
    // A hedge along the walls and the open sides.
    ...each("vaso_planta", [
      [1, 0],
      [3, 0],
      [5, 0],
      [7, 0],
      [17, 0],
    ]),
    ...each("vaso_planta", [
      [0, 1],
      [0, 3],
      [0, 5],
      [0, 7],
      [0, 9],
      [0, 11],
      [0, 13],
      [0, 17],
    ]),
    ...each("vaso_planta", [
      [17, 4],
      [17, 8],
      [17, 12],
      [17, 17],
      [3, 17],
      [7, 17],
      [12, 17],
    ]),
    at("urli_flores", 0, 0),
  ],
};
