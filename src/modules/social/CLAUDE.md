# social — vizinhos: limites, registro, favoritos, visitas, cartas e presentes

Guarda o que um visitante fez na lanchonete de um vizinho (pedidos e ajudas)
e aplica os limites das janelas móveis. Regras: GDD §12; números em
`catalog/content/neighbors.ts`; o porquê em `docs/decisions.md`.

## Invariantes

- `domain/neighbor-limits.ts` é puro: apetite (porções somando
  todos os vizinhos), no máximo metade do balcão por pedido, ajudas por
  vizinho, plano do pedido (moedas e XP dos dois lados) e recompensa da ajuda. Duas janelas: `NEIGHBOR_WINDOW_MS` (apetite e ajudas) e `RATING_WINDOW_MS` (avaliação). Só registros
  dentro dela contam; `refillAt` = o mais antigo + a duração da janela.
- **Sujeiras** (`domain/messes.ts`, puro): uma por fatia de tempo (`slot`), e o lugar sai de dono + fatia + lugares livres, que o `play`
  passa. Nunca são gravadas: só `mess_slot` de cada uma limpa. Cada fatia escolhe em uma parte da sala só dela, por isso duas nunca
  caem no mesmo lugar e uma não se mexe quando outra some. Para limpar, o chamador também precisa do lock do **dono**.
- `recordOrder`/`recordHelp`/`recordRating` validam o limite e gravam o registro na mesma
  chamada. O chamador (`play`) **precisa ter o lock da lanchonete do
  visitante**, senão dois pedidos simultâneos passariam do apetite.
- `hostId` nulo em `recordOrder` e `getAllowance`: um vizinho do jogo (GDD §12), sem conta. Só há pedidos, que gastam o mesmo apetite; ajudas e
  avaliação vêm zeradas.
- O módulo não mexe em moedas, XP nem balcões: devolve o plano e o `play`
  cobra, credita, consome porções e dá XP.
- `kind` é persistido (`order`, `help_prep`, `help_clean`, `help_mess`, `rating`): não renomeie. `help_prep` e `help_clean` só existem em
  registros antigos, de quando havia etapas de preparo e prato estragado; ainda contam no limite e viram aviso.
- `takeUnseenForHost` marca como vistos todos os registros do dono e devolve
  os 200 mais recentes (o `play` soma os pedidos iguais e mostra até 10 avisos); roda dentro da transação da ação do dono
  (`play/application/pipeline/run-player-action.ts`, depois do caso de uso).

- **Favoritos** (`social.favorites`): no máximo `CITY_LOTS`, um por lote da
  cidade. `setFavorite` é idempotente e o chamador precisa ter o lock da
  lanchonete do jogador (senão dois cliques passariam do limite).
- `assignCityLots` (pura, exportada) decide quem aparece na cidade e em que
  lote; o `play` junta nível, favorito e última atividade e a chama.
- **Visitas** (`domain/stroll.ts`): uma linha por jogador (o dono na própria lanchonete é a linha em que ele é também o anfitrião), com o último caminho e a hora em que começou. A posição
  (`tileAt`) e a chegada (`arrivesAt`) saem dessa conta, nunca são gravadas. Sem notícia por 12 s, o visitante foi embora: a
  linha fica lá (quem sai fica com `seen_at` em 1970), então leia sempre por `getVisit`/`listVisits`. Não precisa do lock da lanchonete: pedidos fora de ordem se
  resolvem pelo `started_at`, e o mais antigo não muda nada. O caminho vem pronto do `play`.
  `listVisits` traz também o prato pedido há pouco (`meal`), lido de `neighbor_actions`; quem andou depois de pedir não tem.
- **Falas** (`domain/speech.ts`): `listSpokenLines` traz as dos últimos 10 s e, com `forHost`, também as que o dono ainda não leu (`heard_at` nulo). A do próprio dono já nasce lida.
  `hearLines` marca e apaga as lidas; quem fala ou chega também limpa as lidas e as de quem já foi (`forgetOldLines`). `speak` guarda só as últimas 3 não lidas de cada pessoa (`LINES_PER_SPEAKER`), as mesmas que cabem na tela; o id nasce na tela, e reenviar não duplica. `isAway` na visita: o jogo está aberto, mas ninguém mexe nele. Na de um vizinho, `speak` exige `NEIGHBOR_TALK_LEVEL` (`domain/neighbor-talk.ts`), o mesmo nível das cartas; em casa, não.

- **Cartas** (`domain/letter.ts`): `sendLetter` exige o nível de quem envia (`NEIGHBOR_TALK_LEVEL`, no catálogo; ler não exige), arruma o texto e aplica os dois limites (não lidas por remetente na caixa e `LETTERS_PER_DAY` somando todos os vizinhos); o chamador precisa do lock da
  lanchonete de quem **envia**. O id da carta nasce na tela, um por folha: reenviar depois de uma resposta perdida não duplica. `listLetters` devolve as 30 da caixa, não lidas primeiro; as outras ficam no banco. `readLetter` só mexe
  em carta do próprio jogador, e repetir não muda nada. Não há "resposta a", nem lista das enviadas.

- **Presentes** (`domain/gift.ts`): `giftWait` diz por que ainda não dá para presentear (pacote fechado ou menos de 7 dias, sempre por vizinho), e servidor e tela usam a mesma conta.
  `sendGift` só aceita lembranças (`KEEPSAKES`, no catálogo), devolve a peça para o `play` cobrar, ou `null` se aquele id já tinha sido enviado; pede o lock da lanchonete de quem **dá**.
  `openGift` devolve a chave uma vez só, para o `play` pôr no baú. `GiftView.opened` é `null` até lá: **o que há no pacote fechado nunca vai para o navegador**, só o embrulho.
  **Presente do próprio jogo**: `sender_id` nulo e `signature` no lugar (uma ou outro, nunca os dois), com `piece_name` opcional. Só entra à mão, direto no banco; `sendGift` nunca
  o cria, e recusa troféus. A assinatura e o nome aparecem também para as visitas (`KeepsakeView`); o recado, só para quem ganhou.
  A linha nunca é apagada: é ela que diz de quem veio cada lembrança (`listKeepsakes`).

## Tabelas

`social.neighbor_actions` (visitante, dono, tipo, prato, porções, moedas e XP
do dono, `mess_slot`, `created_at`, `seen_at`). Índices por visitante (apetite), por
visitante+dono (ajudas), único por dono+`mess_slot` e parcial de não vistos por dono.

`social.favorites` (jogador, vizinho, `created_at`), chave primária no par.

`social.visits` (visitante, dono, `path` em jsonb, `started_at`, `seen_at`, `is_away`), chave primária no visitante. `said` e `said_at` estão sem uso: podem sair em uma migração depois que a versão
de 2026-12-27 estiver no ar.

Nas duas tabelas, a lanchonete é `host_id` ou, em um vizinho do jogo, `resident_key` (`placeColumns`). Procure sempre por `place`, que junta os dois: em TypeScript, é o `hostId`.

`social.spoken_lines` (dono da lanchonete, quem falou, `body`, `said_at`, `heard_at`). Índices por dono+data e por quem falou.

`social.letters` (remetente, destinatário, `body`, `sent_at`, `read_at`). Índices por destinatário+data e por remetente+destinatário.

`social.gifts` (remetente ou `signature`, destinatário, `furniture_key`, `piece_name`, `note`, `sent_at`, `opened_at`, `sender_told_at`). Índices por destinatário, por remetente e único por par enquanto fechado.

## API

- Server `@/modules/social`: `social(db)` → `getAllowance`, `recordOrder`,
  `recordHelp`, `recordRating`, `listMesses`, `takeUnseenForHost`, `listFavorites`, `setFavorite`, `sendLetter`, `listLetters`, `readLetter`, `sendGift`, `listGifts`, `listKeepsakes`, `listSentGifts`, `openGift`, `takeOpenedGifts`, `getVisit`, `listVisits`, `startStroll`,
  `renewVisit`, `endVisit`, `speak`, `listSpokenLines`, `hearLines`, `forgetOldLines`; `assignCityLots`; `arrivesAt`, `destinationOf`, `tileAt`;
  `SocialError`; tipos.
- Client `@/modules/social/client`: views, `messages`, `canTalkToNeighbors`, `giftWait`, `LETTER_MAX_LENGTH`, `SPEECH_MAX_LENGTH`.

## Erros (`social.*`)

`neighbor_not_found`, `own_cafe`, `invalid_servings`, `appetite_exhausted`,
`appetite_exceeded`, `counter_share`, `help_limit`, `rating_limit`, `no_seat`, `not_seated`, `mess_gone`, `favorite_limit`, `too_far`, `not_there`, `speech_empty`, `speech_too_long`, `speech_locked`, `letters_locked`, `letter_empty`, `letter_too_long`, `letter_limit`, `mailbox_full`, `not_a_gift`, `gift_locked`, `gift_still_wrapped`, `gift_same_neighbor`.
