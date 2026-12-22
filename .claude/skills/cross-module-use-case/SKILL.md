---
name: cross-module-use-case
description: Adiciona uma ação do jogador que envolve mais de um módulo (ex.: escolher receita = debitar moedas + ocupar fogão + contar missão) como caso de uso do módulo play, com server action, transação, lock da lanchonete, sync do mundo e retorno de GameSnapshot. Use sempre que uma ação precisar de duas ou mais APIs de módulos de jogo.
---

# Caso de uso entre módulos (`play`)

Fonte da verdade: [docs/architecture.md § Fluxo de uma ação no jogo](../../../docs/architecture.md)
e a regra de jogo no [docs/GDD.md](../../../docs/GDD.md). Leia o `CLAUDE.md`
de cada módulo envolvido e do `play`.

## Onde fica

```
src/modules/play/
  application/use-cases/<verbo-objeto>.ts   # o caso de uso (1 por arquivo): (ctx, args) => Promise<void>
  ui/actions.ts                             # server action fina ("use server")
```

Módulos de jogo **não** se importam; só o `play` importa vários
`@/modules/<m>` (APIs públicas, nunca caminhos profundos). Leia o
`src/modules/play/CLAUDE.md` (pipeline e invariantes).

## O que já existe no `play` (não reimplemente)

- `PlayContext` (`application/context.ts`): `{ tx, playerId, now, cafe,
  kitchen, dining, economy, progression, notices }`, todas as APIs ligadas
  à mesma transação.
- `runPlayerAction(user, now, work)` / `playInTransaction(tx, user, now, work)`
  (`application/run-player-action.ts`): transação → `ensurePlayerInitialized`
  → `cafe.lockCafe` → `syncWorld` → `work(ctx)` → `buildSnapshot`. Traduz
  `DomainError` para pt-BR (`messageFor`) e devolve `ActionResult`.
- `playerLevel(ctx)`, `recordProgress(ctx, events)` (missões + avisos),
  `grantXpWithRewards(ctx, xp, events)` (XP + recompensa de nível + missões),
  `payReward(ctx, reward, reason, ref)`.

## Passos

1. [ ] **Regra no GDD**: a ação está descrita? Se não, atualize o GDD primeiro
       (e `record-decision` se for regra nova).
2. [ ] **Partes por módulo**: cada módulo expõe só o próprio pedaço na sua
       factory (`kitchen(tx).chooseRecipe`, `economy(tx).debit`...). Falta
       uma função? Adicione no módulo dono, não no `play`. O módulo valida e
       **devolve** custos/recompensas; quem cobra é o `play`.
3. [ ] **Caso de uso** `application/use-cases/<verbo-objeto>.ts`, recebendo
       `ctx: PlayContext` + args. Lock e sync já foram feitos pelo pipeline.
   1. Nível, se precisar: `await playerLevel(ctx)` → `playerLevel` no input do módulo.
   2. Chame o módulo dono (valida e devolve o preço) e **debite** logo em
      seguida (`ctx.economy.debit`, lança `economy.insufficient_funds`); se
      o preço vem do catálogo, debite antes de mutar.
   3. Efeitos derivados: `grantXpWithRewards` (XP) e/ou `recordProgress`
      (eventos de missão; sem eventos após mudar nível/tamanho).
   4. Não retorne nada: o snapshot é montado pelo pipeline.
4. [ ] **Server action** em `ui/actions.ts`: mantenha a assinatura posicional
       e delegue para `perform(schema, input, (args) => (ctx) => useCase(ctx, args))`
       (sessão → zod → `systemNow()` uma vez → `runPlayerAction`).
5. [ ] **Erros**: códigos `<modulo>.<motivo>` com texto no `messages` do
       `client.ts` do módulo dono (o `play` junta todos em `messageFor`).
6. [ ] **Cliente**: o componente chama a action e substitui o estado pelo
       `snapshot` retornado (também quando `ok: false`). Nada de calcular
       economia no navegador.

## Esqueleto

```ts
// play/application/use-cases/choose-recipe.ts
import type { PlayContext } from "../context";
import { playerLevel } from "../player-level";

export type ChooseRecipeArgs = { stoveId: string; recipeKey: string };

export async function chooseRecipe(ctx: PlayContext, { stoveId, recipeKey }: ChooseRecipeArgs) {
  const { playerId, now } = ctx;
  const level = await playerLevel(ctx);
  const { cost } = await ctx.kitchen.chooseRecipe({ playerId, stoveId, recipeKey, playerLevel: level, now });
  await ctx.economy.debit({ playerId, currency: "coins", amount: cost, reason: "recipe_cost", ref: recipeKey, now });
}
```

```ts
// play/ui/actions.ts
"use server";
export async function chooseRecipe(stoveId: string, recipeKey: string): Promise<ActionResult> {
  return perform(z.object({ stoveId: id, recipeKey: key }), { stoveId, recipeKey }, (args) => (ctx) =>
    chooseRecipeUseCase(ctx, args),
  );
}
```

## Checklist

- [ ] Nenhum `new Date()`/`Date.now()` fora da server action (use `ctx.now`).
- [ ] O caso de uso roda via `runPlayerAction` (uma transação, lock, sync).
- [ ] Débito cedo (logo após o módulo dono validar e devolver o preço); o rollback cobre o resto.
- [ ] Toda mudança de saldo passa pela `economy` (gera linha no extrato).
- [ ] `snapshot.ts` (contrato com a UI) só muda de forma retrocompatível.
- [ ] Erros novos têm texto em `messages` do módulo dono.
- [ ] `npm run typecheck && npm run lint && npm test`; revisão com
      `architecture-reviewer` (e `sql-reviewer` se mexeu em SQL).
