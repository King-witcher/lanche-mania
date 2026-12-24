import type { Resident } from "../../resident-types";
import { at, each, longTable, tableForFour, tableForTwo } from "./place";

const WHITE = { table: "mesa_moderna", chair: "cadeira_moderna" };
const SAGE = { table: "mesa_moderna", chair: "cadeira_moderna_salvia" };

/** Moderna, with bare walls and room to breathe: light wood, white and sage, and a shared table behind the aquarium. */
export const STUDIO: Resident = {
  key: "valeria-monteiro",
  ownerName: "Valéria Monteiro",
  avatarKey: "bianca",
  cafeName: "Linha Clara",
  level: 13,
  address: 7,
  expansionTier: 2,
  comfortLevel: 0,
  floorKey: "piso_porcelanato",
  wallKey: "parede_mdf",
  doorKey: "porta_simples",
  menu: ["torta_de_limao", "esfiha", "bolo_de_chocolate", "milk_shake", "panqueca"],
  pieces: [
    // The kitchen, along the right wall.
    ...each("fogao_industrial", [[8, 0], [9, 0], [10, 0], [11, 0], [12, 0]]),
    ...each("balcao_moderno", [[8, 2], [9, 2], [10, 2], [11, 2], [12, 2]]),
    // The aquarium hides the shared table from the back of the room.
    at("aquario", 5, 4),
    ...each("vaso_planta", [[4, 4], [7, 4]]),
    ...longTable(WHITE, 5, 7, 3),
    ...[3, 7].flatMap((y) => tableForTwo(SAGE, 2, y)),
    ...[6, 10].flatMap((y) => tableForFour(SAGE, 12, y)),
    ...[4, 8].flatMap((x) => tableForFour(SAGE, x, 11)),
    ...each("vaso_planta", [[0, 0], [3, 0], [6, 0], [13, 0], [0, 5], [0, 9], [0, 13], [13, 3], [13, 13]]),
  ],
};
