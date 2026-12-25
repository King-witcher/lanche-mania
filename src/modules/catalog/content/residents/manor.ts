import type { Resident } from "../../resident-types";
import { at, each, longTable } from "./place";

const SET = { table: "mesa_gala", chair: "cadeira_gala" };

/** An old manor: painted tiles, inlaid wood and a hedged walk from the door to the fountain. */
export const MANOR: Resident = {
  key: "ricardo-moura",
  ownerName: "Ricardo Moura",
  avatarKey: "rubens",
  cafeName: "Solar das Águas",
  level: 40,
  address: 5,
  expansionTier: 5,
  comfortLevel: 10,
  floorKey: "piso_marchetaria",
  wallKey: "parede_azulejo",
  doorKey: "porta_dourada",
  menu: ["file_ao_molho_madeira", "bacalhoada", "torta_holandesa", "barreado", "salmao_ao_maracuja", "floresta_negra", "arroz_doce"],
  pieces: [
    // The open kitchen, along the right wall.
    ...each("fogao_gala", [[11, 0], [12, 0], [13, 0], [14, 0], [15, 0], [16, 0], [17, 0], [18, 0]]),
    ...each("balcao_gala", [[11, 2], [12, 2], [13, 2], [14, 2], [15, 2], [16, 2], [17, 2]]),
    at("cafeteira_cobre", 10, 0),
    // The walk, with the fountain at the end of it.
    at("fonte_pedra", 9, 10),
    ...each("vaso_planta", [[2, 9], [4, 9], [6, 9], [8, 9], [11, 9], [13, 9], [15, 9], [17, 9]]),
    ...each("vaso_planta", [[2, 12], [4, 12], [6, 12], [8, 12], [11, 12], [13, 12], [15, 12], [17, 12]]),
    ...each("xicara_ouro", [[19, 9], [19, 12]]),
    // Long tables on both sides of it.
    ...[3, 9, 15].flatMap((x) => longTable(SET, x, 6, 2)),
    ...[3, 9, 15].flatMap((x) => longTable(SET, x, 15, 2)),
    // The music room, in the back corner.
    at("piano_armario", 0, 2, 90),
    at("relogio_pendulo", 0, 0),
    ...each("vaso_planta", [[2, 0], [7, 0], [19, 0], [0, 5], [0, 14], [0, 19], [19, 19]]),
    ...longTable(SET, 4, 2, 2),
    ...each("espelho_gala", [[2, 0], [7, 0]]),
    at("relogio_sol", 10, 0),
    ...each("arandela_latao", [[4, 0], [5, 0], [19, 0]]),
    ...each("espelho_gala", [[0, 7], [0, 11], [0, 15]], 90),
    ...each("arandela_latao", [[0, 5], [0, 9], [0, 13]], 90),
  ],
};
