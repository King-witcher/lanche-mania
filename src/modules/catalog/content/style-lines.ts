import type { StyleLine } from "../types";

/** Shown to the player as "coleções". In the order the player meets them. */
export const STYLE_LINES: readonly StyleLine[] = [
  { key: "caseira", name: "Coleção Caseira", description: "Madeira clara, verde-sálvia e creme, com jeito de casa de fazenda." },
  { key: "classica", name: "Coleção Clássica", description: "Mogno, veludo vermelho, mármore branco e latão envelhecido." },
  { key: "retro", name: "Coleção Retrô", description: "Turquesa, creme e muito cromado, como uma lanchonete dos anos 50." },
  { key: "industrial", name: "Coleção Industrial", description: "Ferro preto, madeira bruta, tijolo e lâmpadas quentes." },
  { key: "indiana", name: "Coleção Indiana", description: "Madeira entalhada, latão e tecidos em açafrão, magenta e índigo." },
  { key: "gala", name: "Coleção Gala", description: "Azul-marinho, dourado e mármore, para a lanchonete que já chegou ao topo." },
];
