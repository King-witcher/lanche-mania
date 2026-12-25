import type { DecorSet } from "../types";

/**
 * Pieces that tell a little story together (GDD §6). Whoever has them all in the
 * room is worth one more piece of decor, once: a nice find that nobody needs,
 * since the room has a limit of pieces that count.
 *
 * Only decor and wall pieces, which never take the place of another. They mix
 * collections on purpose.
 */
export const DECOR_SETS: readonly DecorSet[] = [
  { key: "cantinho_da_leitura", name: "Cantinho da leitura", pieces: ["estante_livros", "luminaria_piso"] },
  { key: "janela_florida", name: "Janela florida", pieces: ["janela_cortina", "vaso_planta"] },
  { key: "anos_50", name: "Anos 50", pieces: ["jukebox", "relogio_retro", "letreiro_xicara"] },
  { key: "oficina", name: "Oficina", pieces: ["lousa_cardapio", "prateleira_canos", "refletor_tripe"] },
  { key: "cobre_e_latao", name: "Cobre e latão", pieces: ["cafeteira_cobre", "arandela_latao"] },
  { key: "tarde_em_jaipur", name: "Tarde em Jaipur", pieces: ["tapecaria_elefante", "urli_flores"] },
  { key: "sala_de_musica", name: "Sala de música", pieces: ["piano_armario", "relogio_pendulo"] },
  { key: "jardim_de_inverno", name: "Jardim de inverno", pieces: ["fonte_pedra", "vaso_planta"] },
];
