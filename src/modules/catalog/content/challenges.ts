import { HOUR } from "@/shared/kernel";
import type { ChallengeEffort, ChallengeSize, ChallengeTemplate } from "../challenge-types";
import { maxWaitersForLevel } from "./progression";

/** The challenges of each day, one of each size, in the order they are shown. */
export const DAILY_SIZES = ["easy", "medium", "hard"] as const satisfies readonly ChallengeSize[];

/** Days between the deadline of a timed goal and the next one, even if it was done early. */
export const TIMED_BREAK_DAYS = 2;

/**
 * Checked by simulation (docs/decisions/progressao.md, 2026-12-22). Easy fits
 * one visit a day: its dishes are ready while the player is still there.
 * Medium may take coming back on the same day, hard does, and a timed goal fits
 * everybody. The rewards add up to 2 to 15% of the day's sales.
 */
export const CHALLENGE_EFFORT: Record<ChallengeSize, ChallengeEffort> = {
  easy: {
    hallHours: 1,
    maxCookHours: 0.5,
    stoveHours: 4,
    batches: 2,
    differentDishes: 2,
    neighborDays: 1,
    neighborServings: 3,
    reward: { coinsPerLevel: 100, premium: 0 },
  },
  medium: {
    hallHours: 4,
    maxCookHours: 4,
    stoveHours: 12,
    batches: 6,
    differentDishes: 3,
    neighborDays: 1,
    neighborServings: 6,
    reward: { coinsPerLevel: 200, premium: 0 },
  },
  hard: {
    hallHours: 10,
    maxCookHours: 8,
    stoveHours: 30,
    batches: 8,
    differentDishes: 6,
    neighborDays: 1,
    neighborServings: 8,
    reward: { coinsPerLevel: 300, premium: 0 },
  },
  timed: {
    hallHours: 20,
    maxCookHours: 12,
    stoveHours: 100,
    batches: 12,
    differentDishes: 10,
    neighborDays: 4,
    neighborServings: 20,
    reward: { coinsPerLevel: 1_000, premium: 5 },
  },
};

const SEATS_PER_WAITER = 7;
const CUSTOMERS_PER_SEAT = 5;

/**
 * Customers per hour of the hall a player of this level can have (GDD §6): every
 * waiter hired, 3 stars, no decor and no comfort. By level and not by the real hall, so
 * taking the chairs away or cooking a single dish does not make a challenge smaller.
 */
export function expectedCustomersPerHour(level: number): number {
  return maxWaitersForLevel(level) * SEATS_PER_WAITER * CUSTOMERS_PER_SEAT;
}

/** A purchase challenge asks for what costs between these, per level: a treat, not a chair, and within reach. */
export const LUXURY_COINS_PER_LEVEL = { min: 2_000, max: 15_000 };

/** Different pieces of one line that make a room, and how many of them the player must still have to buy. */
export const PIECES_OF_A_LINE = { total: 5, missing: 2 };

/** A challenge about cooking many dishes only counts these: ten quick ones would take minutes. */
export const LONG_DISH_MS = 1 * HOUR;

/** What may be drawn. Keys are saved with each challenge: add freely, never rename or remove. */
export const CHALLENGES: readonly ChallengeTemplate[] = [
  // customers: somebody we know asks for what they love
  {
    key: "turma_do_cliente",
    theme: "customers",
    title: "Mesa para a turma",
    description: "{customer} vem com a turma toda: venda {count} porções de {dish}.",
    ask: { type: "sell_dish", favorite: true },
    sizes: ["easy", "medium"],
  },
  {
    key: "saudade_do_prato",
    theme: "customers",
    title: "Que saudade!",
    description: "{customer} só fala em {dish}. Venda {count} porções.",
    ask: { type: "sell_dish", favorite: true },
    sizes: ["easy", "medium", "hard"],
  },
  {
    key: "boca_a_boca",
    theme: "customers",
    title: "Boca a boca",
    description: "{customer} contou para a rua inteira que aqui tem {dish}. Venda {count} porções.",
    ask: { type: "sell_dish", favorite: true },
    sizes: ["medium", "hard"],
  },
  {
    key: "encomenda_grande",
    theme: "customers",
    title: "Encomenda grande",
    description: "{customer} está organizando uma festa no bairro: venda {count} porções de {dish}.",
    ask: { type: "sell_dish", favorite: true },
    sizes: ["timed"],
    days: 5,
  },

  // menu: what to cook today
  {
    key: "prato_do_dia",
    theme: "menu",
    title: "Prato do dia",
    description: "O destaque da lousa é {dish}: venda {count} porções.",
    ask: { type: "sell_dish" },
    sizes: ["easy", "medium", "hard"],
  },
  {
    key: "almoco_completo",
    theme: "menu",
    title: "Almoço completo",
    description: "Venda pelo menos um prato salgado, uma bebida e um doce.",
    ask: { type: "sell_every_course" },
    sizes: ["easy"],
  },
  {
    key: "dia_de_doce",
    theme: "menu",
    title: "Dia de doce",
    description: "Venda {count} doces diferentes.",
    ask: { type: "sell_different", course: "sweet" },
    sizes: ["easy", "medium"],
  },
  {
    key: "estufa_cheia",
    theme: "menu",
    title: "Estufa cheia",
    description: "Venda {count} pratos salgados diferentes.",
    ask: { type: "sell_different", course: "savory" },
    sizes: ["easy", "medium"],
  },
  {
    key: "mao_na_massa",
    theme: "menu",
    title: "Mão na massa",
    description: "Prepare {dish} {times} e leve ao balcão.",
    ask: { type: "cook_dish" },
    sizes: ["easy", "medium"],
  },
  {
    key: "de_tudo_um_pouco",
    theme: "menu",
    title: "De tudo um pouco",
    description: "Leve ao balcão {count} pratos diferentes que levem 1 hora ou mais no fogão.",
    ask: { type: "cook_different" },
    sizes: ["medium", "hard"],
  },
  {
    key: "panela_grande",
    theme: "menu",
    title: "Panela grande",
    description: "Prepare {dish} {times} e leve ao balcão.",
    ask: { type: "cook_dish", style: "batch" },
    sizes: ["hard", "timed"],
    days: 6,
  },
  {
    key: "festival_de_sabores",
    theme: "menu",
    title: "Festival de sabores",
    description: "Leve ao balcão {count} pratos diferentes que levem 1 hora ou mais no fogão.",
    ask: { type: "cook_different" },
    sizes: ["timed"],
    days: 4,
  },

  // care: plenty to choose from
  {
    key: "barriga_cheia",
    theme: "care",
    title: "Opção é o que não falta",
    description: "Atenda {count} clientes com {dishes} pratos diferentes ou mais no balcão.",
    ask: { type: "serve_with_choice" },
    sizes: ["easy", "medium", "hard"],
  },
  {
    key: "casa_farta",
    theme: "care",
    title: "Fama de casa farta",
    description: "Atenda {count} clientes com {dishes} pratos diferentes ou mais no balcão.",
    ask: { type: "serve_with_choice" },
    sizes: ["timed"],
    days: 7,
  },

  // neighborhood
  {
    key: "boa_vizinhanca",
    theme: "neighborhood",
    title: "Boa vizinhança",
    description: "Peça um prato ou dê uma ajuda na lanchonete de um vizinho.",
    ask: { type: "visit_neighbors" },
    sizes: ["easy"],
  },
  {
    key: "provar_ao_lado",
    theme: "neighborhood",
    title: "Prova ao lado",
    description: "Coma {count} porções na lanchonete dos vizinhos.",
    ask: { type: "eat_at_neighbors" },
    sizes: ["easy", "medium"],
  },
  {
    key: "volta_no_bairro",
    theme: "neighborhood",
    title: "Volta no bairro",
    description: "Em {count} dias diferentes, peça um prato ou dê uma ajuda na lanchonete de um vizinho.",
    ask: { type: "visit_neighbors" },
    sizes: ["timed"],
    days: 5,
  },

  // decor: only with a few days to save for it
  {
    key: "sala_com_estilo",
    theme: "decor",
    title: "Sala com estilo",
    description: "Tenha {count} móveis ou enfeites diferentes da {line}, na sala ou no baú.",
    ask: { type: "line_pieces" },
    sizes: ["timed"],
    days: 7,
  },
  {
    key: "mimo_para_a_casa",
    theme: "decor",
    title: "Um mimo para a casa",
    description: "Junte moedas e compre na Loja: {item}.",
    ask: { type: "buy_item" },
    sizes: ["timed"],
    days: 7,
  },

  // volume
  {
    key: "casa_movimentada",
    theme: "volume",
    title: "Casa movimentada",
    description: "Sirva {count} clientes.",
    ask: { type: "serve_customers" },
    sizes: ["easy", "medium", "hard"],
  },
  {
    key: "caixa_cheio",
    theme: "volume",
    title: "Caixa cheio",
    description: "Ganhe {count} moedas com os clientes do salão.",
    ask: { type: "earn_coins" },
    sizes: ["medium", "hard"],
  },
  {
    key: "cofrinho",
    theme: "volume",
    title: "De olho no cofrinho",
    description: "Ganhe {count} moedas com os clientes do salão.",
    ask: { type: "earn_coins" },
    sizes: ["timed"],
    days: 5,
  },
  {
    key: "fila_na_calcada",
    theme: "volume",
    title: "Fila na calçada",
    description: "Sirva {count} clientes.",
    ask: { type: "serve_customers" },
    sizes: ["timed"],
    days: 5,
  },
];
