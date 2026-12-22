# Módulo `play`: orquestração + tela de jogo

Único módulo que compõe os outros módulos de jogo (`cafe`, `kitchen`,
`dining`, `economy`, `progression`, `identity`), sempre pelas APIs públicas
(`@/modules/<m>` / `@/modules/<m>/client`). Também é dono da tela de jogo
(cena Pixi, HUD, painéis em `ui/`). Regras de jogo: [GDD](../../../docs/GDD.md).

## Estrutura

```
application/
  snapshot.ts               # CONTRATO server ↔ tela: GameSnapshot, ActionResult, SyncSummary
  context.ts                # PlayContext (APIs dos módulos ligadas à transação) e PlayWork
  run-player-action.ts      # pipeline: playInTransaction + runPlayerAction (erros → pt-BR)
  ensure-player-initialized.ts  # cria o estado do jogador no 1º acesso (idempotente)
  sync-world.ts             # salão até `now`: porções, moedas, missões de clientes
  grant-xp-with-rewards.ts  # XP → paga recompensas de nível → missões
  record-progress.ts        # eventos + WorldFacts → missões (avisos "Missão concluída")
  pay-reward.ts, player-level.ts, build-snapshot.ts, messages.ts
  use-cases/<verbo-objeto>.ts   # uma ação do jogador por arquivo: (ctx, args) => Promise<void>
ui/actions.ts               # server actions (borda): sessão → zod → relógio → runPlayerAction
ui/audio/                   # música de fundo: score.ts (partitura pura), instruments.ts (síntese), music-player.ts (agendador), hook
index.ts                    # server: loadGame(user) para a página /play
client.ts                   # client: GameScreen e o que a tela precisa
```

## Pipeline de uma ação

```
ui/actions.ts  requireUser() → schema.safeParse(args) → now = systemNow()  (uma vez)
  runPlayerAction(user, now, work)
    withTransaction(tx) → playInTransaction:
      ctx = createPlayContext(tx, playerId, now)
      ensurePlayerInitialized(ctx)   # createCafe (+ registerAppliance), openWallet, initProgress, initDining
      ctx.cafe.lockCafe(playerId)    # select ... for update: serializa as ações do jogador
      syncWorld(ctx)                 # dining.simulate → kitchen.consumeServings → economy.credit → missões
      work(ctx)                      # o caso de uso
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
- Avisos (`ctx.notices`, pt-BR) são produzidos pelo `play`: subida de nível
  e missão concluída.
- `snapshot.ts` é contrato com a UI: mudanças só retrocompatíveis.
- Em arquivos `"use server"` só se exportam funções async; helpers ficam
  sem `export`. Nomes que começam com `use` em chamadas disparam a regra de
  hooks do ESLint: por isso a ação é `applySurface` e o caso de uso `applySurfaceStyle`.

## Erros

Códigos próprios: `play.invalid_input`, `play.unexpected`. Os textos de
todos os módulos são juntados em `application/messages.ts` (`messageFor`);
código sem texto loga um aviso e cai na mensagem genérica.

## Como adicionar uma ação

Siga a skill [`cross-module-use-case`](../../../.claude/skills/cross-module-use-case/SKILL.md):
pedaços novos nos módulos donos → `application/use-cases/<verbo-objeto>.ts`
recebendo `(ctx, args)` → server action em `ui/actions.ts` com `perform(schema, input, …)`.
