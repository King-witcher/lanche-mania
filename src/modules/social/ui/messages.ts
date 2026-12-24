import { CITY_LOTS } from "@/modules/catalog";
import type { SocialErrorCode } from "../domain/errors";

/** pt-BR texts for the social error codes, used by the delivery layer. */
export const messages = {
  "social.neighbor_not_found": "Essa lanchonete não existe (ou ainda não abriu).",
  "social.own_cafe": "Essa é a sua própria lanchonete.",
  "social.invalid_servings": "Quantidade de porções inválida.",
  "social.appetite_exhausted": "Barriga cheia! Espere o apetite voltar para pedir de novo.",
  "social.appetite_exceeded": "Você não aguenta comer tudo isso agora. Peça menos porções.",
  "social.counter_share": "Deixe comida para os clientes do vizinho: peça no máximo metade do balcão.",
  "social.help_limit": "Você já ajudou bastante esse vizinho. Volte mais tarde.",
  "social.nothing_to_help": "Esse fogão não precisa de ajuda agora.",
  "social.mess_gone": "Essa sujeira já foi limpa.",
  "social.rating_limit": "Você já deu suas estrelas para esse vizinho. Volte mais tarde.",
  "social.no_seat": "Não há lugar livre para sentar agora.",
  "social.not_seated": "Sente-se a uma mesa para pedir.",
  "social.too_far": "Chegue mais perto para fazer isso.",
  "social.favorite_limit": `Só cabem ${CITY_LOTS} favoritos na vizinhança. Tire a estrela de alguém antes.`,
} as const satisfies Record<SocialErrorCode, string>;
