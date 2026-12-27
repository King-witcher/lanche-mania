import type { EconomyErrorCode } from "../domain/errors";
import type { LedgerReason } from "../domain/reasons";

/** pt-BR text for each error code this module throws. */
export const messages: Record<EconomyErrorCode, string> = {
  "economy.invalid_amount": "Valor inválido.",
  "economy.insufficient_funds": "Saldo insuficiente.",
  "economy.wallet_not_found": "Carteira não encontrada.",
};

/** pt-BR label for each ledger reason (extrato). */
export const ledgerReasonLabels: Record<LedgerReason, string> = {
  start: "Saldo inicial",
  recipe_cost: "Ingredientes da receita",
  customers: "Pagamento de clientes",
  furniture_purchase: "Compra de móvel",
  furniture_refund: "Venda de móvel",
  stove_upgrade: "Evolução de fogão",
  expansion: "Ampliação da lanchonete",
  comfort: "Conforto da casa",
  station_refund: "Devolução do aparador",
  price_refund: "Devolução: a loja ficou mais barata",
  surface_purchase: "Compra de piso, parede ou porta",
  waiter_hire: "Contratação de garçom",
  rush: "Apressar prato",
  xp_boost: "Boost de XP",
  supply_purchase: "Compra de tempero ou poção",
  level_reward: "Recompensa de nível",
  mission_reward: "Recompensa de missão",
  challenge_reward: "Recompensa de desafio",
  daily_stamp: "Raspadinha do dia",
  star_visit: "Visita pela boa nota",
  neighbor_order: "Pedido na lanchonete de um vizinho",
  neighbor_sale: "Venda para um vizinho",
  neighbor_help: "Ajuda a um vizinho",
  neighbor_gift: "Presente para um vizinho",
};
