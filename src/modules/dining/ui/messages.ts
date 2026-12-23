import type { DiningErrorCode } from "../domain/errors";

/** pt-BR texts for the dining error codes, used by the delivery layer. */
export const messages = {
  "dining.waiter_limit": "Você já tem o máximo de garçons para o seu nível. Suba de nível para contratar mais.",
  "dining.not_initialized": "O salão da sua lanchonete ainda não foi preparado.",
  "dining.closed": "Esta lanchonete está fechada agora. Espere na porta até ela abrir.",
} as const satisfies Record<DiningErrorCode, string>;
