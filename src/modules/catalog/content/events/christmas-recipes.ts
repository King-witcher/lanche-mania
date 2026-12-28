import { HOUR } from "@/shared/kernel/time";
import type { Recipe } from "../../types";

/**
 * One dish for each stretch of the game, as with the pieces: a single one would be too poor for who is far ahead or
 * locked for who has just started. They follow the balancing of `RECIPES` (content/recipes.ts), with nothing extra: who
 * misses the date only misses the flavor. No quick one: rabanada, on the menu all year, already is.
 */
export const CHRISTMAS_RECIPES: readonly Recipe[] = [
  {
    key: "panetone",
    name: "Panetone",
    description: "Fofinho, alto e cheio de frutas. Tem quem cate as passas, e tem quem as defenda.",
    style: "batch",
    course: "sweet",
    unlockLevel: 7,
    cost: 1_950,
    prepSteps: ["Sovar a massa", "Juntar as frutas", "Assar na forma de papel"],
    cookMs: 6 * HOUR,
    freshMs: 48 * HOUR,
    servings: 110,
    pricePerServing: 59,
    xpPerServing: 13,
    visual: { color: 0xc98a4b, sprite: "/sprites/dishes/panetone.webp" },
  },
  {
    key: "peru_de_natal",
    name: "Peru de Natal",
    description: "Dourado por fora, suculento por dentro. A mesa inteira fica em silêncio quando ele chega.",
    style: "special",
    course: "savory",
    unlockLevel: 18,
    cost: 2_650,
    prepSteps: ["Temperar de véspera", "Assar devagar", "Regar com o molho"],
    cookMs: 4 * HOUR,
    freshMs: 24 * HOUR,
    servings: 56,
    pricePerServing: 158,
    xpPerServing: 27,
    visual: { color: 0xb8682f, sprite: "/sprites/dishes/peru_de_natal.webp" },
  },
  {
    key: "tronco_de_natal",
    name: "Tronco de Natal",
    description: "Parece lenha, mas é rocambole de chocolate. Ninguém vai pôr este na lareira.",
    style: "special",
    course: "sweet",
    unlockLevel: 36,
    cost: 6_900,
    prepSteps: ["Assar a massa fina", "Rechear e enrolar", "Riscar a casca no chocolate"],
    cookMs: 5 * HOUR,
    freshMs: 24 * HOUR,
    servings: 92,
    pricePerServing: 250,
    xpPerServing: 49,
    visual: { color: 0x6b3f26, sprite: "/sprites/dishes/tronco_de_natal.webp" },
  },
];
