import type { Resident } from "../../resident-types";
import { at, each, tableForFour, tableForTwo } from "./place";

const BLUE = { table: "mesa_quadrada_branco", chair: "cadeira_madeira_azul" };
const YELLOW = { table: "mesa_quadrada_branco", chair: "cadeira_madeira_amarelo" };

/** For who is just starting: the first pieces of the shop in a small room, only well chosen and in two colors. */
export const VERANDA: Resident = {
  key: "sofia-nogueira",
  ownerName: "Sofia Nogueira",
  avatarKey: "nina",
  cafeName: "Varanda Azul",
  level: 7,
  address: 3,
  expansionTier: 1,
  comfortLevel: 0,
  floorKey: "piso_madeira",
  wallKey: "parede_listrada_azul",
  doorKey: "porta_fazenda",
  menu: ["pudim", "coxinha", "bolo_de_cenoura", "x_salada"],
  pieces: [
    // The kitchen, in the back corner.
    ...each("fogao_simples", [[1, 0], [2, 0], [3, 0], [4, 0]]),
    ...each("balcao_moderno", [[1, 2], [2, 2], [3, 2], [4, 2]]),
    // A table for two among the flowers.
    ...tableForTwo(YELLOW, 8, 1),
    ...each("quadro_flores", [[6, 0], [8, 0], [10, 0]]),
    // The colors take turns, like a checkerboard.
    ...tableForFour(BLUE, 4, 6),
    ...tableForFour(YELLOW, 8, 5),
    ...tableForFour(BLUE, 8, 9),
    // The reading corner, by the left wall.
    at("luminaria_piso", 0, 3),
    at("estante_livros", 0, 4, 90),
    ...each("quadro_flores", [[0, 2], [0, 7]], 90),
    ...each("vaso_planta", [[0, 0], [6, 0], [11, 0], [0, 7], [0, 11], [11, 7], [11, 11], [4, 11]]),
  ],
};
