# social — vizinhos: limites, registro, favoritos e visitas

Guarda o que um visitante fez na lanchonete de um vizinho (pedidos e ajudas)
e aplica os limites da janela móvel de 24 h. Regras: GDD §12; números em
`catalog/content/neighbors.ts`; o porquê em `docs/decisions.md`.

## Invariantes

- `domain/neighbor-limits.ts` é puro: apetite (`5 + nível` porções somando
  todos os vizinhos), no máximo metade do balcão por pedido, ajudas por
  vizinho, plano do pedido (moedas e XP dos dois lados) e recompensa da ajuda. Só registros com `created_at > now − 24 h`
  contam; `refillAt` = registro mais antigo da janela + 24 h.
- `recordOrder`/`recordHelp` validam o limite e gravam o registro na mesma
  chamada. O chamador (`play`) **precisa ter o lock da lanchonete do
  visitante**, senão dois pedidos simultâneos passariam do apetite.
- O módulo não mexe em moedas, XP nem balcões: devolve o plano e o `play`
  cobra, credita, consome porções e dá XP.
- `kind` é persistido (`order`, `help_prep`, `help_clean`): não renomeie. `help_prep` só existe em
  registros antigos, de quando havia etapas de preparo; ainda conta no limite e vira aviso.
- `takeUnseenForHost` marca como vistos todos os registros do dono e devolve
  os 10 mais recentes (avisos); roda dentro da transação da ação do dono
  (`play/application/run-player-action.ts`, depois do caso de uso).

- **Favoritos** (`social.favorites`): no máximo `CITY_LOTS`, um por lote da
  cidade. `setFavorite` é idempotente e o chamador precisa ter o lock da
  lanchonete do jogador (senão dois cliques passariam do limite).
- `assignCityLots` (pura, exportada) decide quem aparece na cidade e em que
  lote; o `play` junta nível, favorito e última atividade e a chama.
- **Visitas** (`domain/stroll.ts`): uma linha por visitante, com o último caminho e a hora em que começou. A posição
  (`tileAt`) e a chegada (`arrivesAt`) saem dessa conta, nunca são gravadas. Sem notícia por 12 s, o visitante foi embora: a
  linha fica lá (quem sai fica com `seen_at` em 1970), então leia sempre por `getVisit`/`listVisits`. Não precisa do lock da lanchonete: pedidos fora de ordem se
  resolvem pelo `started_at`, e o mais antigo não muda nada. O caminho vem pronto do `play`.

## Tabelas

`social.neighbor_actions` (visitante, dono, tipo, prato, porções, moedas e XP
do dono, `created_at`, `seen_at`). Índices por visitante (apetite), por
visitante+dono (ajudas) e parcial de não vistos por dono.

`social.favorites` (jogador, vizinho, `created_at`), chave primária no par.

`social.visits` (visitante, dono, `path` em jsonb, `started_at`, `seen_at`), chave primária no visitante.

## API

- Server `@/modules/social`: `social(db)` → `getAllowance`, `recordOrder`,
  `recordHelp`, `takeUnseenForHost`, `listFavorites`, `setFavorite`, `getVisit`, `listVisits`, `startStroll`,
  `renewVisit`, `endVisit`; `assignCityLots`; `arrivesAt`, `destinationOf`, `tileAt`;
  `SocialError`; tipos.
- Client `@/modules/social/client`: views, `messages`.

## Erros (`social.*`)

`neighbor_not_found`, `own_cafe`, `invalid_servings`, `appetite_exhausted`,
`appetite_exceeded`, `counter_share`, `help_limit`, `nothing_to_help`, `favorite_limit`, `too_far`.
