import { CITY_LOTS, GIFT_EVERY_MS, GIFT_SAME_NEIGHBOR_MS, NEIGHBOR_TALK_LEVEL } from "@/modules/catalog";
import { DAY } from "@/shared/kernel/time";
import type { SocialErrorCode } from "../domain/errors";
import { LETTER_MAX_LENGTH, LETTERS_PER_DAY, MAX_UNREAD_PER_SENDER } from "../domain/letter";
import { SPEECH_MAX_LENGTH } from "../domain/speech";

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
  "social.not_there": "Você não está nesta lanchonete agora. Ande por ela antes de falar.",
  "social.speech_empty": "Escreva alguma coisa para falar.",
  "social.speech_too_long": `Fale em até ${SPEECH_MAX_LENGTH} letras por vez.`,
  "social.favorite_limit": `Só cabem ${CITY_LOTS} favoritos na vizinhança. Tire um deles antes.`,
  "social.speech_locked": `Você vai poder falar na lanchonete dos vizinhos a partir do nível ${NEIGHBOR_TALK_LEVEL}.`,
  "social.letters_locked": `Você vai poder escrever cartinhas a partir do nível ${NEIGHBOR_TALK_LEVEL}.`,
  "social.letter_empty": "Escreva alguma coisa na cartinha antes de enviar.",
  "social.letter_too_long": `A cartinha não coube no papel: use até ${LETTER_MAX_LENGTH} letras.`,
  "social.letter_limit": `Você já mandou ${LETTERS_PER_DAY} cartinhas em 24 horas. Deixe o carteiro descansar e tente mais tarde.`,
  "social.mailbox_full": `Já há ${MAX_UNREAD_PER_SENDER} cartinhas suas esperando nessa caixa de correio. Mande outra quando alguma for lida.`,
  "social.not_a_gift": "Isso não dá para dar de presente.",
  "social.gift_locked": "Esse presente libera em um nível mais alto.",
  "social.gift_still_wrapped": "Seu último presente ainda está embrulhado na caixa de correio desse vizinho. Espere ele ser aberto.",
  "social.gift_same_neighbor": `Dá para presentear o mesmo vizinho uma vez a cada ${GIFT_SAME_NEIGHBOR_MS / DAY} dias.`,
  "social.gift_too_soon": `Dá para dar um presente a cada ${GIFT_EVERY_MS / DAY} dias.`,
} as const satisfies Record<SocialErrorCode, string>;
