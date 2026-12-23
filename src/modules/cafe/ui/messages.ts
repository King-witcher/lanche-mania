import { CAFE_NAME_MAX_LENGTH } from "../domain";

/** Player-facing text for each `cafe.*` DomainError code. */
export const messages: Record<string, string> = {
  "cafe.not_found": "Sua lanchonete ainda não foi criada.",
  "cafe.name_too_long": `O nome da lanchonete pode ter no máximo ${CAFE_NAME_MAX_LENGTH} caracteres.`,
  "cafe.unreachable": "Não dá para chegar até lá: tem móvel no caminho.",
  "cafe.item_not_found": "Esse móvel não está mais na lanchonete.",
  "cafe.unknown_furniture": "Móvel desconhecido.",
  "cafe.unknown_surface": "Piso, parede ou porta desconhecida.",
  "cafe.unknown_tier": "Tamanho de lanchonete desconhecido.",
  "cafe.out_of_bounds": "O móvel precisa caber dentro da lanchonete.",
  "cafe.overlap": "Já tem outro móvel nesse lugar.",
  "cafe.not_on_wall": "Esse item só pode ficar pendurado na parede.",
  "cafe.on_door": "Aí é a porta: pendure em outro ponto da parede.",
  "cafe.locked_by_level": "Você ainda não tem nível para isso.",
  "cafe.last_stove": "Esse é seu único fogão: não dá para tirar.",
  "cafe.last_counter": "Esse é seu único balcão: não dá para tirar.",
  "cafe.not_in_chest": "Esse móvel não está mais no baú.",
  "cafe.not_for_sale": "Esse fogão não está à venda: evolua um que você já tem.",
  "cafe.not_a_color": "Essa peça não vem nessa cor.",
  "cafe.event_over": "Essa peça era por tempo limitado e já saiu da loja.",
  "cafe.stove_changed": "Esse fogão já mudou de nível. Confira de novo antes de evoluir.",
  "cafe.not_upgradable": "Isso não dá para evoluir mais.",
  "cafe.not_swappable": "Esse fogão já foi trocado. Confira de novo.",
  "cafe.max_size": "Sua lanchonete já está no tamanho máximo.",
  "cafe.surface_owned": "Você já comprou esse item.",
  "cafe.surface_not_owned": "Compre antes de aplicar.",
};
