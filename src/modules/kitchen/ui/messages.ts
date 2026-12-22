/** pt-BR text for each kitchen error code, used by the delivery layer. */
export const messages = {
  "kitchen.stove_not_found": "Fogão não encontrado.",
  "kitchen.counter_not_found": "Balcão não encontrado.",
  "kitchen.stove_busy": "Este fogão já está em uso.",
  "kitchen.stove_empty": "Este fogão está vazio.",
  "kitchen.not_preparing": "Não há etapa de preparo para fazer neste fogão.",
  "kitchen.not_cooking": "Só dá para apressar um prato que está cozinhando.",
  "kitchen.not_ready": "O prato ainda não está pronto.",
  "kitchen.not_spoiled": "Só dá para limpar um fogão com prato estragado.",
  "kitchen.nothing_to_discard": "Não há prato para jogar fora neste fogão.",
  "kitchen.unknown_recipe": "Receita desconhecida.",
  "kitchen.recipe_locked": "Você ainda não tem nível para esta receita.",
  "kitchen.counter_occupied": "Este balcão já tem outro prato.",
  "kitchen.counter_empty": "Este balcão já está vazio.",
  "kitchen.no_counter_available": "Nenhum balcão livre. Libere ou compre um balcão.",
  "kitchen.invalid_servings": "Quantidade de porções inválida.",
  "kitchen.not_enough_servings": "Não há porções suficientes no balcão.",
  "kitchen.stove_not_empty": "Só dá para guardar ou vender um fogão vazio.",
  "kitchen.counter_not_empty": "Só dá para guardar ou vender um balcão vazio.",
} as const satisfies Record<string, string>;

export type KitchenErrorCode = keyof typeof messages;
