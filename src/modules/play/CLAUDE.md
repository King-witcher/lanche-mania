# Módulo `play`: orquestração + tela de jogo

Único módulo que compõe os outros módulos de jogo (`cafe`, `kitchen`,
`dining`, `economy`, `progression`, `identity`, `social`), sempre pelas APIs públicas
(`@/modules/<m>` / `@/modules/<m>/client`). Também é dono da tela de jogo
(cena Pixi, HUD, painéis em `ui/`). Regras de jogo: [GDD](../../../docs/GDD.md).

## Estrutura

```
application/
  snapshot.ts               # CONTRATO server ↔ tela: GameSnapshot, ActionResult, SyncSummary
  context.ts                # PlayContext (APIs dos módulos ligadas à transação) e PlayWork
  run-player-action.ts      # pipeline: playInTransaction + runPlayerAction (erros → pt-BR)
  ensure-player-initialized.ts  # cria o estado do jogador no 1º acesso (idempotente)
  cafe-view.ts              # `cafeViewOf`: a sala com a decoração, que depende da hora (peça de evento conta mais enquanto ele dura)
  load-world.ts             # lê de uma vez o estado que a ação vai usar; os módulos lembram dele até gravar
  sync-world.ts             # salão até `now`: porções, moedas, XP por cliente (em dobro com o boost), missões de clientes
  welcome-star-visitor.ts   # visita pela nota alta: Diamante, aviso e quem a cena encena
  grant-xp-with-rewards.ts  # XP → paga recompensas de nível → missões
  record-progress.ts        # eventos + WorldFacts → missões (avisos "Missão concluída")
  level-unlocks.ts          # o que cada nível libera (puro: usado nos parabéns e na janela de níveis)
  release-item.ts           # tira um móvel da sala (vender ou guardar): fogão/balcão precisa estar vazio
  register-if-appliance.ts  # o inverso: fogão/balcão que entra na sala entra na cozinha
  stove-level.ts            # nível de um fogão, lido da sala, para a cozinha e a tela
  room-capacity.ts          # quantas cadeiras cabem na sala, pelos garçons
  hall-capacity.ts, servings.ts  # contas puras que servidor e tela dividem
  failure.ts                # erro → código e texto pt-BR (as duas pipelines usam)
  pay-reward.ts, player-level.ts, build-snapshot.ts, messages.ts
  use-cases/<verbo-objeto>.ts   # uma ação do jogador por arquivo: (ctx, args) => Promise<void>
  visit-snapshot.ts         # CONTRATO server ↔ tela de visita: VisitSnapshot, VisitActionResult
  neighbors/                # visita (GDD §12): run-neighbor-action (pipeline com 2 lanchonetes),
                            # load-visit, build-visit-snapshot, list-neighbors (com lote na cidade),
                            # act-during-visit (o que não toca no café do dono: favoritar, escrever carta), neighbor-notices; quem anda na sala, dono ou visita: walk-at-cafe, list-people,
                            # ensure-beside e ensure-at (ajudar) e ensure-seated (pedir);
                            # list-messes (onde pode haver sujeira), owner-spot (onde fica o dono que não está jogando), floor-in-sight, reward-help (paga qualquer ajuda)
  run-presence.ts           # pipeline leve da presença: notícia do jogador (está ali, anda, fala) → quem está lá (sem transação, lock nem simulação)
  presence.ts               # CONTRATO de /play/presence: quem está na lanchonete e para onde anda
  cafe-title.ts             # como chamar uma lanchonete (com ou sem nome)
  residents/                # vizinhos do jogo: resident-views (vizinho e sala), resident-day (cozinha e salão pelo relógio, puro),
                            # resident-arrivals (quem já chegou, puro), build-resident-visit (o `VisitSnapshot`), order-at-resident (comer lá)
  showcase/                 # o que o link público de uma lanchonete mostra (`CafeShowcase`: nada privado entra ali), de jogador ou de vizinho do jogo
ui/picture/                 # a foto do salão no servidor (sem Pixi), para a prévia dos links; ui/share/: botão, endereço e cartão da página pública
ui/visit-actions.ts         # server actions da visita: syncVisit, orderAtNeighbor, orderAtResident, helpNeighbor, cleanNeighborMess, rateNeighbor, favoriteFromVisit, sendLetterFromVisit
ui/visit/                   # tela de visita (cena só leitura, andar, mesa e cardápio, ajuda, avaliação); visit-click.ts (puro) diz o que cada clique faz, e o tooltip usa o mesmo
ui/letters/                 # cartas: `letter-overlay` (o que está aberto), folha de papel (ler e escrever), caixa de correio, aviso de carta nova
ui/gifts/                   # presentes: escolher, abrir, linha na caixa de correio, botão no canto (`gift-button`), aviso e a plaquinha "Presente de Ana"; `use-unwrapping` segura o que há dentro até o pacote parar de tremer
ui/presence/                # presence-edge (borda da rota HTTP), presence-client (fetch), use-stroll (andar e falar), use-own-stroll (na própria sala, com o aviso de visita); o da visita é `visit/use-visit-stroll`
ui/actions.ts               # server actions (borda): sessão → zod → relógio → runPlayerAction
ui/color-swatches.tsx       # bolinhas de cor de uma peça: cards da loja e barra do editor
ui/decor-nouns.ts           # como a tela chama cada grupo de peças que decora
ui/game-screen.tsx          # monta a tela: cena, HUD e, por cima, o que estiver aberto
ui/overlays/                # o que cada overlay aberto mostra: open-overlay (diálogos e cards), open-panel (painéis da barra)
ui/interaction/             # modos da tela (jogar/editar/posicionar/provar), filas otimistas (móveis e pratos), atalhos
ui/room-space-text.ts       # por que a sala não recebe mais uma peça, e o aviso da cadeira sem garçom (a conta está em `interaction/room-space.ts`)
ui/edit/                    # barra do editor: ações do móvel selecionado, ou loja e baú; nada flutua sobre a sala
ui/try-on/                  # provador: a peça nova na própria sala antes de pagar, e a barra de comprar ou voltar
ui/guide/                   # guia da missão atual: nextStep (puro), cartão, balão no fogão, destaque na barra
ui/panels/shop/sections.ts  # menu da loja: grupos e suas abas; `ShopSection` é sempre a aba, nunca o grupo
                            # `eventGroup`: a seção dos eventos abertos (GDD §8), que a loja e o `EventButton` do HUD usam
ui/panels/shop/line-shelf.ts   # galeria de coleções: ordem e quantas peças o jogador tem; foto em `StyleLine.photo`
ui/panels/shop/board-card.tsx  # card da loja e do baú: nome, o que soma na decoração (se somar) e botão; o resto vai em `details` (tooltip)
ui/level-up/                # parabéns ao subir de nível e janela de níveis (`levels-dialog`, clique na barra de XP): o que cada um paga e libera
ui/whats-new/               # modal "O que mudou": as versões (`RELEASES` do catálogo) que este navegador ainda não mostrou; pelo perfil, a última de novo
ui/refund/                  # aviso de moedas devolvidas (`wallet.unseenRefund`): o motivo é um texto fixo, a trocar na próxima devolução
ui/state/use-rewards.ts     # resgatar missões e a raspadinha do dia, um clique por vez
ui/panels/loyalty-dialog.tsx + ui/state/use-daily-card.ts  # raspadinha: abre sozinha quando a do dia espera, depois dos parabéns, e pelo `ScratchCardButton` do HUD
ui/scene/                   # cena Pixi; scene-input.ts traduz gestos (mouse/toque) em eventos por modo, item-layer.ts desenha os móveis
ui/scene/actors/            # actor-layer (coordena), customers + customer (visita), arrivals (quem entra), cast + friends + choose-seat (quem é, amigos e onde senta), waiter-crew (pedidos), visitors (jogadores: o dono e as visitas)
ui/hud/explain/             # cards "como funciona" do HUD (InfoPopover; com `onOpen`, o clique abre um diálogo em vez de fixar o card); números vêm das regras puras dos módulos, nunca digitados no texto
ui/audio/                   # música de fundo: score.ts (partitura pura), instruments.ts (síntese), music-player.ts (agendador), hook;
                            # audio-output.ts: o único `AudioContext` da página; só abre em um clique ou tecla
                            # success-sound.ts (fanfarra de missão e nível, síntese), cash-sound.ts (cliente pagou, gravação), gift-sound.ts (abrir presente, síntese) e `playSuccess`/`playCash`, que ficam mudos sem clique antes, desligados ou com a aba escondida
index.ts                    # server: loadGame(user) para /play, loadVisit(user, username) para /play/visit/[username]
client.ts                   # client: GameScreen, VisitScreen e o que as telas precisam
```

## Pipeline de uma ação

```
ui/actions.ts  requireUser() → schema.safeParse(args) → now = systemNow()  (uma vez)
  runPlayerAction(user, now, work)
    withTransaction(tx) → playInTransaction:
      ctx = createPlayContext(tx, playerId, now)
      ensurePlayerInitialized(ctx)   # createCafe (+ registerAppliance), openWallet, initProgress, initDining
      ctx.cafe.lockCafe(playerId)    # select ... for update: serializa as ações do jogador
      syncWorld(ctx)                 # loadWorld → dining.simulate → kitchen.consumeServings → economy.credit → XP + missões
      welcomeStarVisitor(ctx, sync)  # a visita garantida pela nota alta, se alguém comeu agora
      recordProgress(ctx)            # a missão aberta pode já estar cumprida (acabou de abrir, ou a meta mudou no catálogo)
      openChallenges(ctx)            # vence os desafios antigos e sorteia os novos
      work(ctx)                      # o caso de uso
      openChallenges(ctx)            # de novo: a ação pode ter terminado as lições
      announceNeighborActions(ctx)   # o que vizinhos fizeram aqui → ctx.notices (marca como visto)
      buildSnapshot(ctx, user, lastSync)
  ← { ok: true, snapshot }
  DomainError → rollback; { ok: false, code, error: pt-BR, snapshot } (snapshot refeito em outra transação, sem a ação)
  erro inesperado → log; code "play.unexpected", texto genérico
  args inválidos → { ok: false, code: "play.invalid_input" } (sem snapshot)
```

`loadGame(user)` (página) roda o mesmo pipeline sem ação.

## Invariantes

- **Uma transação por ação**, com `lockCafe` antes de qualquer leitura de
  estado do jogo. `ensurePlayerInitialized` vem antes do lock porque cria a
  lanchonete (é idempotente e seguro em concorrência).
- **Sync antes da ação**: o salão é simulado até `now` antes do caso de uso,
  e só uma vez por transação (simular o mesmo intervalo duas vezes duplicaria
  moedas).
- **Leituras** (ver "Poucas idas ao banco" na arquitetura): chamar de novo `getRoomView`, `getKitchenView` ou
  `playerLevel` na mesma ação não custa consulta. Nada disso pode ser lido antes do `lockCafe`: ficaria velho.
  Leituras independentes vão em `Promise.all`. Parte nova do estado que toda ação lê → `loadWorld`.
- **Relógio lido uma vez** na borda (`actions.ts` / `loadGame`). Nada em
  `application/` chama `new Date()`/`Date.now()`; tudo usa `ctx.now`.
- **Ordem dos efeitos** num caso de uso: validar no módulo dono (que devolve
  o custo) → debitar (`economy.debit`) → demais mudanças → efeitos derivados
  (XP com `grantXpWithRewards`, missões com `recordProgress`). Se algo falha,
  o rollback desfaz tudo; a ordem é para leitura e para o erro mais útil.
- Toda mudança de saldo passa pela `economy` com um `LedgerReason`; valores
  zero são pulados.
- Nível (`playerLevel(ctx)`) e `WorldFacts` são montados aqui; os módulos só
  recebem `playerLevel` no input.
- Avisos (`ctx.notices`, pt-BR) são produzidos pelo `play`: missão concluída, a visita da Aurora e
  o que os vizinhos fizeram. Subida de nível não gera aviso: `useLevelUp`
  compara o nível do snapshot com o último visto naquele navegador
  (`localStorage`), então a que veio com o jogo fechado também é comemorada.
- **O que abre sozinho** na tela de jogo, um por vez e só com nada aberto: parabéns de nível → moedas devolvidas → "O que mudou" → raspadinha.
  A última versão vista fica no `localStorage`, como o nível; quem chega no nível 1 começa da atual.
- `snapshot.ts` e `visit-snapshot.ts` são contrato com a UI: mudanças só retrocompatíveis. Campo que sai do tipo continua sendo enviado por uma versão
  (`open-tabs.ts`): quem está com a aba aberta durante a publicação ainda usa a tela anterior.
- **Visita** (`neighbors/run-neighbor-action.ts`): uma ação trava visitante e
  dono em ordem de `player_id`; só olhar trava só o dono e roda em
  `withRollback` (nada é gravado). Simula só o salão do dono (antes de mexer
  nos balcões dele); casos de uso recebem `NeighborContext { visitor, host, hostUser }`.
  `ensurePlayerInitialized` roda antes dos locks, então só pode inserir linhas
  que faltam (nunca travar/atualizar linha existente), senão vira deadlock. Avisos do dono gerados na
  ação se perdem; ele vê o registro do `social` no próximo snapshot
  (`announceNeighborActions`, que marca como visto).
- **Andar na visita** (GDD §12): a tela pede um destino (`useStroll.walkTo`), espera a resposta e a chegada, e só
  então abre o pedido ou ajuda. Quem garante a regra é o servidor: ação nova de visita que
  depende do lugar começa por `ensureBeside`, `ensureAt` ou `ensureSeated`. A sujeira do chão não é móvel: na cena ela atende por `messIdOf` (`mess-layer.ts`), como a porta por `DOOR_ID`; a da mesa é a própria mesa. O garçom que leva o prato é só da cena (`Diner`: cliente ou visitante), e por isso quem segura o visitante à mesa até terminar de comer é a tela (`useMeal`). A presença não usa `runPlayerAction` nem lock: nada nela pode ler ou gravar o jogo de alguém além da linha em `social.visits`.
- **O dono que não está jogando** (`neighbors/owner-spot.ts`, puro): fica parado, porque andar pareceria que ele está jogando agora. O lugar sai da sala, e só a tela da visita o põe em cena
  (`alsoThere` do `useStroll`). Não tem linha em `social.visits`; quando o dono de verdade chega, a cena segue com o mesmo `id`. `PresenceView.isHostOut`: ele está em outra lanchonete.
- **O que anda com um clique**: chão, cadeira e, na visita, o que tem ação. O clique que fecha algo aberto não anda (`useOpenAtPress`: o menu do botão direito já fechou quando a cena recebe o clique).
- **Andar em casa** (`useOwnStroll`): nenhuma ação da própria lanchonete espera o personagem nem olha onde ele está. `ScenePerson.isMe` é quem joga nesta tela. Móvel posto em cima dele na edição: `stepAside` o tira de lá ao voltar a jogar.
- **Foto do salão** (`ui/picture/`): usa as medidas da cena que não dependem do Pixi (`iso`, `wall-line`, `furniture-stance`, `door-shape`, `hall-layout`). Mudou onde algo é desenhado?
  Mude ali, e a cena e a foto seguem juntas. Esses arquivos não podem importar `pixi.js`: rodam no servidor.
- **Conversas da cena**: par novo só entre quem está perto (`earshot.ts`); de longe, só quem tem `loud` no catálogo. As falas de evento chegam por `HallMood.eventTalk`, pela hora do servidor. Fala de jogador não passa por `Chat`: tem balão próprio (`SpeechLayer.playerSays`).
- **Vizinhos do jogo** (`NeighborView.isResident`): o `id` não é uuid e não existe no banco, então nenhuma ação os aceita, menos `orderAtResident`: esconda o que
  depende do dono (`host.isResident`). A leitura (`visitInTransaction` sem `work`) também os conhece. O prato pedido lá chega à cena por `ResidentPresence.serve`. `cityLot` deles começa em `CITY_LOTS`
  (`cafe-lots.ts`). Andar e falar usam o mesmo `useStroll`, com `residentPresence` no lugar do servidor; o caminho é o mesmo `findWay`.
- **Menu do botão direito** (`ui/interaction/item-menu.ts`, puro): só no modo jogar (`onItemMenu`); na edição o botão direito gira.
  É atalho: ação nova ali precisa ter também um caminho por clique, porque no toque não há menu. Ações de `useLayoutActions`
  podem rodar nos dois modos: só mexem na seleção quando o modo é a edição.
- **Filas otimistas** (`ui/interaction/use-action-queue.ts`: uma ação por vez, em ordem, e de novo se não houve resposta, então
  repetir precisa ser seguro): só os móveis, os pratos escolhidos no Cardápio e os fogões servidos ou limpos aparecem antes da resposta.
- **Fila da cozinha** (`use-kitchen-queue.ts`): cozinhar, servir e limpar vão na mesma fila, para um prato novo nunca chegar antes de o fogão esvaziar. O `snapshot`
  que a tela usa sai dela, já com os fogões servidos (`withEmptiedStoves`, `served-dishes.ts`, puro). O `MenuModal` mostra a cozinha e o saldo por `withChosenDishes` (`chosen-dishes.ts`, puro), nunca direto
  do `snapshot`: é assim que cliques seguidos acham cada um o seu fogão livre e não gastam o mesmo dinheiro duas vezes. Fora do Cardápio, o prato escolhido só aparece com a resposta.
- **Enquadramento** (`ui/scene/framing.ts`, puro): decide o zoom ao abrir; a `Camera` só aplica. Só a roda e a pinça gravam o zoom lembrado (`zoom-preference.ts`), nunca um enquadramento automático.
- **Passar o dedo** (`scene-input.ts`, `SceneView.sweepable`): só começa em cima de um fogão a esvaziar; em qualquer outro lugar, arrastar move a câmera. Os fogões entre dois pontos do gesto também contam.
- **Fila dos móveis** (`use-layout-queue.ts`): mover, comprar,
  vender (também direto do baú), guardar e tirar móveis do baú. A tela de edição usa o `cafe` da
  fila, nunca o `snapshot.cafe`; `unsaved-*` é compra (ou peça do baú) ainda sem id real, não
  pode ser movida, guardada nem vendida. Handlers de gesto leem o modo por `current()`:
  um gesto rápido termina antes de o React renderizar.
- **Dinheiro na mão dos clientes** (`ui/state/hall-guests.ts`): o servidor
  credita a venda na sync, mas o `snapshot` que `useGame` devolve já vem sem o
  que os `guests` em cena não pagaram. A cena chama `onGuestSettled` uma vez
  por cliente (comeu, perdeu a cadeira ou a edição abriu); sem isso o saldo da
  tela fica baixo até `MAX_HOLD_MS`. Na visita os clientes não mostram
  pagamento: o dinheiro é do dono.
- **Despensa na mão** (modo `use`, `ui/interaction/{supply-targets,use-supply-in-hand}.ts`): `supplyTargets` diz onde o item serve e o que
  dá ali; a cena só desenha isso (`SceneView.offers`). Os toques entram em fila, porque `run` recusa uma ação enquanto outra não volta.
  Quantas porções vão em cada um: `useSeasonAmount` (navegador), que a `HandBar` muda e o `CounterCard` segue.
  As moedas do tempero já vêm em `kitchen.consumeServings`, então entram no crédito da venda e em `lastSync`. A `pantry` do
  dono não vai no `VisitSnapshot`.
- **Passar o mouse mostra, clicar age**: fogão (`StoveHoverTip`), balcão (`CounterHoverTip`) e os outros móveis (`PieceHoverTip`). O clique no balcão abre `CounterCard`, com
  os mesmos números (`CounterNumbers`) e os botões; no toque só há ele.
- **Voltar de outra página** (`ui/state/use-game.ts`): o Next guarda a tela de jogo e a mostra de novo com o estado antigo, mas a página já
  rodou `loadGame`, que grava a sync. Por isso `useGame` adota também o `initialSnapshot` novo. De resposta atrasada ele só
  descarta o estado: clientes e avisos daquele intervalo não vêm em nenhuma outra.
- **Boost de XP**: `syncWorld` passa as vendas por `progression.spendXpBoost`. `lastSync.sales` já traz o XP dobrado por
  porção (a cena e o saldo retido leem dali), e um prato pode vir em mais de uma linha (tempero ou boost em só parte das porções, ou a gorjeta mudou no meio); os desafios somam essas linhas, então
  as moedas do tempero contam nas metas de venda.
- **Gorjeta**: `syncWorld` passa preço (já com o tempero) e XP por `withTip` (`catalog`) com o `tipFactor` que o `dining` dá a cada grupo de porções
  (a nota da casa muda no meio de uma ausência), antes do boost. Cardápio e cartão do balcão usam a mesma conta, com a gorjeta de agora: número na tela igual ao que cai no saldo.
  Os corações e as `CHARMED_LINES` da cena são só enfeite, sorteados no navegador.
- **Visita da Aurora** (`welcome-star-visitor.ts`): só no pipeline do próprio jogador, nunca na visita de um vizinho, porque ele
  precisa estar lá para ver. Ela é o primeiro `HallGuest` da sync (`characterKey`) e segura o Diamante até pagar, como as moedas.
  Se a Aurora já está no salão, a que vem pelas estrelas espera ela sair (`Arrivals.next`).
- **Avisos da sync** (`ui/state/sync-summary.ts`): saem de `lastSync`, e não de `ctx.notices`, que é só para comemorar.
- **A lanchonete nunca fecha**: sem comida nos balcões ninguém chega, e a porta mostra "Já volto" (`scene/door/door-sign.ts`). A porta não é móvel: na cena ela atende por `DOOR_ID`,
  e só na visita recebe clique, para voltar para casa. `dining.customersPerHour` é o fluxo com comida; o que a tela mostra é `comingPerHour` (`hall-facts.ts`).
- **Trocar no lugar** (`use-cases/swap-pieces.ts`): o pedido leva a peça e a quantidade que o jogador viu, e o servidor recusa se a sala mudou.
- **Ver na sala** (`ui/try-on/`): só troca o `cafe` que a cena recebe; nada vai ao servidor até o jogador comprar na barra. A cena fica só para olhar
  (`SceneView.lookOnly`), e o painel de onde o jogador veio continua montado, apenas escondido: "Voltar" o mostra como estava.
- **Caixa de correio** (`ui/scene/mailbox.ts`): não é móvel, atende por `MAILBOX_ID` e só recebe cliques com `SceneView.mailboxIsButton`.
  `letters` vai no `GameSnapshot`, nunca no `VisitSnapshot`: são do dono. O aviso de carta nova é do navegador (`useLetterNews`), não de `ctx.notices`.
  A folha mostra uma carta só, sem histórico: ao responder, `LetterWriter` vira para a original (`replyTo`) sem perder o rascunho.
  Escrever, e falar na lanchonete de um vizinho (`speak-at-cafe.ts`), só do `NEIGHBOR_TALK_LEVEL` em diante (`canTalkToNeighbors`; `LettersLocked` fica no lugar dos botões); ler, sempre.
  Carta não depende do lugar do visitante: vai pelo correio.
- **Ampliação à vista** (`ui/state/expansion-offer.ts`, pura; `ui/scene/expansion-lot.ts`): a cena só marca o terreno e avisa o
  clique (`onExpansionClick`), que abre a confirmação com o preço. Tudo fica em `Backdrop.marks`, atrás das árvores e das pessoas. `SceneSnapshot.expansion` não existe na visita.
- **Desafios** (`application/open-challenges.ts`): conferidos a cada ação do jogador, depois da sync e de
  `recordProgress`, e de novo depois do caso de uso. Ação nova que um desafio deva contar → mande o evento por `recordProgress`.
- **Painel de Missões** (`ui/state/goal-sections.ts`): diz o que vai em "Hoje" e em "Mais", o que há para resgatar e o que é
  novidade (vista por navegador, em `use-seen-goals.ts`). Durante as lições (`progress.learning`) não há seções.
- **Guia da missão** (`ui/guide/`, durante as lições e, depois delas, só nas missões com `guided`): `currentGuide` segue uma missão só, a
  primeira em andamento cujo passo tem alvo; se todas esperam, `restock` sugere repor o balcão. Prato pronto sem
  balcão livre passa na frente de tudo: `freeCounterStep` manda comprar mais um. O destaque de receita e de seção da
  loja vale para qualquer uma em andamento. `nextStep(mission, snapshot, nowMs)` é pura
  e devolve uma frase e um alvo (fogão, seção da loja, painel); sem alvo, é
  esperar. Tipo de meta novo no catálogo → novo caso em `nextStep`. O balão e
  o botão pulsando só aparecem até `LAST_POINTING_MISSION`, no modo jogar e
  sem nada aberto; depois disso só o cartão guia. O balão nunca recebe cliques.
- **Tutorial** (`ui/guide/tutorial.ts`, puro; ninguém pula): a etapa sai do nível e das missões, sem
  estado próprio; o primeiro cliente conta por `customersSeen`, que desconta quem a cena ainda vai encenar. Só a tela esconde: botão novo na barra → decida em `PANELS` se o iniciante o vê.
- Em arquivos `"use server"` só se exportam funções async; helpers ficam
  sem `export`. Nomes que começam com `use` em chamadas disparam a regra de
  hooks do Biome: por isso a ação é `applySurface` e o caso de uso `applySurfaceStyle`.

## Erros

Códigos próprios: `play.invalid_input`, `play.unexpected`. Os textos de
todos os módulos são juntados em `application/messages.ts` (`messageFor`);
código sem texto loga um aviso e cai na mensagem genérica.

## Como adicionar uma ação

Siga a skill [`cross-module-use-case`](../../../.claude/skills/cross-module-use-case/SKILL.md):
pedaços novos nos módulos donos → `application/use-cases/<verbo-objeto>.ts`
recebendo `(ctx, args)` → server action em `ui/actions.ts` com `perform(schema, input, …)`.
