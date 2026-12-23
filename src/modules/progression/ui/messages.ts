import type { ProgressionErrorCode } from "../domain/errors";

/** pt-BR text for each progression error code, used by the delivery layer. */
export const messages: Record<ProgressionErrorCode, string> = {
  "progression.invalid_xp": "Quantidade de XP inválida.",
  "progression.not_initialized": "Progresso do jogador não encontrado.",
  "progression.unknown_mission": "Missão desconhecida.",
  "progression.mission_not_completed": "Complete a missão antes de resgatar a recompensa.",
  "progression.mission_already_claimed": "Esta recompensa já foi resgatada.",
  "progression.already_stamped_today": "O carimbo de hoje já está no cartão. O próximo libera às 4 h da manhã.",
  "progression.unknown_challenge": "Desafio desconhecido.",
  "progression.challenge_not_completed": "Complete o desafio antes de resgatar a recompensa.",
  "progression.challenge_already_claimed": "Esta recompensa já foi resgatada.",
  "progression.unknown_boost": "Pacote de boost de XP desconhecido.",
  "progression.boost_locked": "Este pacote de boost de XP ainda não liberou no seu nível.",
  "progression.boost_at_max_level": "Você já está no nível máximo.",
  "progression.boost_bought_today": "Você já comprou o boost de XP hoje. O próximo libera às 4 h da manhã.",
};
