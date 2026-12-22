import type { SpecialChallenge } from "../challenge-types";

/**
 * Challenges launched by hand, for a date everybody knows. To launch one, add
 * an entry: it shows up by itself at `startsAt` and leaves at `endsAt`, for
 * who has finished the lessons and has the level for it. Never rename or
 * remove a key that already started; old entries stay as history.
 *
 *   {
 *     key: "torcida_2027",
 *     title: "Torcida na lanchonete",
 *     description: "O bairro vem ver os jogos aqui: venda {count} porções de {dish} até a final.",
 *     ask: { type: "sell_dish", recipeKey: "pastel_de_queijo" },
 *     size: "timed",
 *     effort: 2,
 *     reward: { coinsPerLevel: 150, premium: 10 },
 *     startsAt: "2027-06-24T04:00-03:00",
 *     endsAt: "2027-07-26T04:00-03:00",
 *   },
 */
export const SPECIAL_CHALLENGES: readonly SpecialChallenge[] = [];
