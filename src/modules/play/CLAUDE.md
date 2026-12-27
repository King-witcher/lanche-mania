# Módulo `play`: orquestração + tela de jogo

Único módulo que compõe os outros módulos de jogo, sempre pelas APIs públicas (`@/modules/<m>` / `@/modules/<m>/client`).
Também é dono da tela de jogo (cena Pixi, HUD, painéis). Regras de jogo: [GDD](../../../docs/GDD.md).

## Onde fica cada coisa

```
domain/                  # contas puras sobre as views dos módulos, que servidor e tela dividem
application/
  contracts/             # o que vai do servidor para a tela: jogo, visita e presença
  pipeline/              # como uma ação roda: contexto, init e lock, sync, resposta, erro
  lookups/               # perguntas curtas ao contexto: nível, nível do fogão, cadeiras que cabem, sala com decoração
  effects/               # o que vem junto de uma ação: XP, prêmio, missão, devolução, entrar e sair da cozinha
  use-cases/<assunto>/   # uma ação do jogador por arquivo: cooking, room, goals, mail, neighbors, player
  neighbors/             # a visita e quem anda na lanchonete: application/neighbors/CLAUDE.md
  residents/             # vizinhos do jogo: a visita montada pelo relógio, sem banco
  showcase/              # o que o link público mostra: nada privado entra ali
ui/                      # a tela, uma pasta por assunto: ui/CLAUDE.md
index.ts, client.ts      # páginas, link público e presença (server); GameScreen e VisitScreen (client)
```

Regras de cada parte, ao lado do código:
[visita e presença](application/neighbors/CLAUDE.md) · [tela](ui/CLAUDE.md) · [cena](ui/scene/CLAUDE.md) ·
[cliques, modos e filas](ui/interaction/CLAUDE.md) · [guia e tutorial](ui/guide/CLAUDE.md) · [tela da visita](ui/visit/CLAUDE.md)

`domain/` só importa `catalog`, `shared` e os `client` dos módulos (`biome.jsonc`). Conta pura que usa um tipo de `contracts/` fica em `application/`.

## Pipeline de uma ação

```
ui/actions.ts  requireUser() → schema.safeParse(args) → now = systemNow()  (uma vez)
  runPlayerAction(user, now, work)
    withTransaction(tx) → playInTransaction:
      initAndLock(ctx)               # cria o estado no 1º acesso → lockCafe
      syncWorld(ctx)                 # loadWorld → previewSimulation → previewConsumption → previewXpBoost → save → XP e missões
      welcomeStarVisitor(ctx, sync)  # a visita garantida pela nota alta, se alguém comeu agora
      recordProgress(ctx)            # a missão aberta pode já estar cumprida (acabou de abrir, ou a meta mudou no catálogo)
      openChallenges(ctx)            # vence os desafios antigos e sorteia os novos
      work(ctx)                      # o caso de uso
      openChallenges(ctx)            # de novo: a ação pode ter terminado as lições
      avisos do que os vizinhos fizeram e abriram → ctx.notices (marca como visto)
      buildSnapshot(ctx, user, lastSync)
  ← { ok: true, snapshot }
```

A página (`loadGame`) roda o mesmo, sem ação. Os fogões mandam vários passos em um pedido (`workAtStoves` → `runKitchenSteps`): passo recusado
sai, a transação recomeça sem ele e os outros valem (`skipRefused`). A resposta vem com `ok: false`, o primeiro erro e o snapshot com os que deram certo.

## Invariantes do servidor

- **Uma transação por ação**, e `initAndLock` é o único lugar com a ordem: criar o que falta, depois os locks, por `player_id`. Outra ordem dá deadlock entre vizinhos.
- **`ensurePlayerInitialized` só pergunta `hasCafe`** e cria tudo na primeira vez. Roda antes dos locks: só insere linha que falta, nunca trava nem
  atualiza. Estado novo de jogador precisa de migração para quem já joga.
- **Nada do jogo é lido antes do `lockCafe`** (fora `hasCafe`): os módulos lembram o que leram, e ficaria velho. Depois dele, repetir `getRoomView`,
  `getKitchenView` ou `playerLevel` não custa consulta. Leituras independentes vão em `Promise.all`; o que toda ação lê entra em `loadWorld`.
- **Sync antes da ação, e só uma vez**: simular o mesmo intervalo de novo duplicaria moedas.
- **`syncWorld` grava, `peekWorld` só calcula** (visita). As duas saem de `previewHall`: o que a sync passar a mudar na tela da visita entra lá.
- **Nunca pague em laço**: `payRewards`, `claimMissions` e `claimChallenges` recebem a lista toda. `grantXp` não trava linha própria: depende do `lockCafe`.
- **Relógio lido uma vez**, na borda. Em `application/`, tudo usa `ctx.now`.
- **Ordem dos efeitos** em um caso de uso: o módulo dono valida e devolve o custo → `economy.debit` → demais mudanças → XP (`grantXpWithRewards`) e
  missões (`recordProgress`). O rollback desfaz tudo; a ordem é para leitura e para o erro mais útil.
- Toda mudança de saldo passa pela `economy`, com um `LedgerReason`.
- Os módulos não descobrem o nível nem os `WorldFacts`: recebem do `play`. Ação que muda um deles chama `recordProgress`, mesmo sem evento; é
  por ele também que os desafios contam.
- **Venda** (`syncWorld`): o preço já vem com o tempero, ganha a gorjeta da hora (`withTip`) e depois o boost de XP. O mesmo prato pode vir em
  mais de uma linha de `lastSync.sales`: some, não conte as linhas. Cardápio e cartão do balcão usam a mesma conta: número na tela igual ao que cai no saldo.
- **Visita da Aurora** (`welcomeStarVisitor`): só no pipeline do próprio jogador, nunca na visita de um vizinho, porque ele precisa estar lá para ver.
- **Desafios**: `openChallenges` roda depois da sync, porque o que vendeu na ausência conta para os que estavam abertos.
- `ctx.notices` (pt-BR) é só para comemorar: missão, Aurora, o que os vizinhos fizeram. Subida de nível não gera aviso: a tela compara o nível.
- **Trocar no lugar** e vender do baú: o pedido leva a peça e a quantidade que o jogador viu, e o servidor recusa se a sala mudou.

## Contratos (`application/contracts/`)

Tudo serializável, com tempo em ms. Mudança só retrocompatível: campo que sai do tipo continua sendo enviado por uma versão, porque quem está com a aba
aberta durante a publicação ainda usa a tela anterior. `letters` e `pantry` são do dono: nunca no `VisitSnapshot`.

## Erros

- Regra violada → rollback e `{ ok: false, code, error, snapshot }`, com o snapshot refeito em outra transação, sem a ação.
- Erro inesperado → log e `play.unexpected`. Argumento inválido → `play.invalid_input`, sem snapshot.
- Os textos dos módulos são juntados em `messageFor` (`pipeline/messages.ts`): código sem texto loga um aviso e cai no genérico.

## Como adicionar uma ação

Skill [`cross-module-use-case`](../../../.claude/skills/cross-module-use-case/SKILL.md). Em resumo: o pedaço novo no módulo dono →
`use-cases/<assunto>/<verbo-objeto>.ts`, recebendo `(ctx, args)` → server action em `ui/actions.ts` com `perform(schema, input, …)`.
Regra que mexe em dinheiro ganha teste com `contextInMemory` (`pipeline/`): as regras de verdade sobre um jogador na memória.
