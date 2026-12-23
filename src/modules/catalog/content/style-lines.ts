import type { StyleLine } from "../types";

/** Shown to the player as "coleções". In the order the player meets them. The photos come from art/line-photos.mjs. */
export const STYLE_LINES: readonly StyleLine[] = [
  {
    key: "caseira",
    name: "Coleção Caseira",
    photo: "/sprites/lines/caseira.webp",
    description: "Madeira clara, verde-sálvia e creme, com jeito de casa de fazenda.",
  },
  {
    key: "moderna",
    name: "Coleção Moderna",
    photo: "/sprites/lines/moderna.webp",
    description: "Madeira clara, branco e linhas retas, como um apartamento novinho.",
  },
  {
    key: "bistro",
    name: "Coleção Bistrô",
    photo: "/sprites/lines/bistro.webp",
    description: "Veludo, mesinhas de mármore e latão, como um café de esquina.",
  },
  {
    key: "retro",
    name: "Coleção Retrô",
    photo: "/sprites/lines/retro.webp",
    description: "Turquesa, creme e muito cromado, como uma lanchonete dos anos 50.",
  },
  {
    key: "industrial",
    name: "Coleção Industrial",
    photo: "/sprites/lines/industrial.webp",
    description: "Ferro preto, madeira bruta, tijolo e lâmpadas quentes.",
  },
  {
    key: "indiana",
    name: "Coleção Indiana",
    photo: "/sprites/lines/indiana.webp",
    description: "Madeira entalhada, latão e tecidos em açafrão, magenta e índigo.",
  },
  {
    key: "classica",
    name: "Coleção Clássica",
    photo: "/sprites/lines/classica.webp",
    description: "Mogno, veludo, mármore e muito ouro, como um palácio.",
  },
  {
    key: "gala",
    name: "Coleção Gala",
    photo: "/sprites/lines/gala.webp",
    description: "Azul-marinho, dourado e mármore, para noites de festa.",
  },
  {
    key: "jardim",
    name: "Coleção Jardim",
    photo: "/sprites/lines/jardim.webp",
    description: "Ferro branco, vime, flores e muito verde, como uma estufa.",
  },
];
