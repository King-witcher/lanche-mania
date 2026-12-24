import type { SpecialChallenge } from "../challenge-types";
import { CHRISTMAS } from "./events/christmas";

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
 *     reward: { coinsPerLevel: 1_500, premium: 10 },
 *     startsAt: "2027-06-24T04:00-03:00",
 *     endsAt: "2027-07-26T04:00-03:00",
 *   },
 */
export const SPECIAL_CHALLENGES: readonly SpecialChallenge[] = [
  {
    key: "natal_2026",
    title: "Natal na lanchonete",
    description: "O bairro veio passar as festas aqui: sirva {count} clientes até o Dia de Reis.",
    ask: { type: "serve_customers" },
    size: "timed",
    effort: 2,
    // The Diamonds pay for the sleigh of the collection.
    reward: { coinsPerLevel: 1_500, premium: 8 },
    startsAt: CHRISTMAS.startsAt,
    endsAt: CHRISTMAS.endsAt,
  },
];
