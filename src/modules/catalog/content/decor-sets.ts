import type { DecorSet } from "../types";

/**
 * Pieces that tell a little story together (GDD §6). Whoever has them all in the
 * room gets the points once, on top of what each piece is worth.
 *
 * Only decor and wall pieces: those add up and never take the place of another,
 * so swapping a chair or a floor for a better one can never undo a set. They mix
 * collections on purpose, and stay small: checked by simulation up to four times
 * these points (docs/decisions/decoracao.md, 2026-12-23).
 */
export const DECOR_SETS: readonly DecorSet[] = [
  { key: "cantinho_da_leitura", name: "Cantinho da leitura", pieces: ["estante_livros", "luminaria_piso"], points: 4 },
  { key: "janela_florida", name: "Janela florida", pieces: ["janela_cortina", "vaso_planta"], points: 3 },
  { key: "anos_50", name: "Anos 50", pieces: ["jukebox", "relogio_retro", "letreiro_xicara"], points: 6 },
  { key: "oficina", name: "Oficina", pieces: ["lousa_cardapio", "prateleira_canos", "refletor_tripe"], points: 5 },
  { key: "cobre_e_latao", name: "Cobre e latão", pieces: ["cafeteira_cobre", "arandela_latao"], points: 4 },
  { key: "tarde_em_jaipur", name: "Tarde em Jaipur", pieces: ["tapecaria_elefante", "urli_flores"], points: 5 },
  { key: "sala_de_musica", name: "Sala de música", pieces: ["piano_armario", "relogio_pendulo"], points: 6 },
  { key: "jardim_de_inverno", name: "Jardim de inverno", pieces: ["fonte_pedra", "vaso_planta"], points: 5 },
];
