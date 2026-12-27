---
name: new-module
description: Cria um novo módulo de domínio em src/modules/<m> (domain/application/infrastructure/ui, index.ts server-only com factory, client.ts, CLAUDE.md, schema SQL). Use quando uma funcionalidade nova não cabe em nenhum módulo existente (cafe, kitchen, dining, economy, progression, identity, play, catalog).
---

# Novo módulo de domínio

Fonte da verdade: [docs/architecture.md](../../../docs/architecture.md) (camadas,
fronteiras, API pública). Regras de jogo: [docs/GDD.md](../../../docs/GDD.md).

## Antes de criar

- [ ] A funcionalidade é mesmo um domínio novo? Se só estende regras de um
      módulo existente, edite aquele módulo.
- [ ] Se ela **precisa de outro módulo** (debitar moedas, contar missão...),
      o módulo novo expõe só a sua parte; a composição vira caso de uso do
      `play` (skill `cross-module-use-case`).
- [ ] Nome do módulo: inglês, singular/curto, minúsculo (`pantry`, `events`).
- [ ] Decisão relevante? Use a skill `record-decision`.

## Estrutura

```
src/modules/<m>/
  domain/            # tipos + funções puras (sem I/O, sem relógio, sem React)
  application/
    ports.ts         # interfaces de repositório
    views.ts         # tipos serializáveis para a tela (timestamps em ms number)
    <verbo-objeto>.ts  # 1 caso de uso por arquivo
  infrastructure/
    sql-<coisa>-repository.ts
    migrations/<YYYYMMDDHHMM>__<m>__<o_que>.sql   # skill sql-migration
  ui/                # componentes React do módulo (sem regras)
  index.ts           # API server: import "server-only" + factory <m>(db)
  client.ts          # API client-safe: views, funções puras, messages, componentes
  CLAUDE.md          # invariantes do módulo
```

Dentro do módulo use **imports relativos**; de fora, só `@/modules/<m>` e
`@/modules/<m>/client`. Pode importar `@/shared/*` e `@/modules/catalog`.
O Biome (`biome.jsonc`) aplica as fronteiras a qualquer pasta em `src/modules/*`,
mas a regra que barra import relativo para fora do módulo conhece os módulos
**pelo nome**: acrescente o novo em todas as listas `{modules,shared,cafe,...}`.
Por isso, nenhuma pasta dentro de um módulo pode ter nome de módulo.

## Esqueleto mínimo

```ts
// domain/thing.ts
import { ensure } from "@/shared/kernel";
export type Thing = { id: string; playerId: string; count: number; updatedAt: Date };
export function addToThing(thing: Thing, amount: number, now: Date): Thing {
  ensure(amount > 0, "<m>.invalid_amount");
  return { ...thing, count: thing.count + amount, updatedAt: now };
}
```

```ts
// application/ports.ts
import type { Thing } from "../domain/thing";
export interface ThingRepository {
  findByPlayer(playerId: string): Promise<Thing | null>;
  save(thing: Thing): Promise<void>;
}
```

```ts
// application/add-to-thing.ts
import { ensure } from "@/shared/kernel";
import { addToThing as addRule } from "../domain/thing";
import type { ThingRepository } from "./ports";

export type AddToThingInput = { playerId: string; amount: number; now: Date };

export async function addToThing(deps: { things: ThingRepository }, input: AddToThingInput) {
  const thing = await deps.things.findByPlayer(input.playerId);
  ensure(thing, "<m>.thing_not_found");
  await deps.things.save(addRule(thing, input.amount, input.now));
}
```

```ts
// infrastructure/sql-thing-repository.ts
import type { Db } from "@/shared/db";
import type { ThingRepository } from "../application/ports";
import type { Thing } from "../domain/thing";

export class SqlThingRepository implements ThingRepository {
  constructor(private readonly db: Db) {}

  async findByPlayer(playerId: string): Promise<Thing | null> {
    const [row] = await this.db<Thing[]>`
      select id, player_id, count, updated_at from <m>.things where player_id = ${playerId}`;
    return row ?? null;
  }

  async save(thing: Thing): Promise<void> {
    await this.db`
      update <m>.things set count = ${thing.count}, updated_at = ${thing.updatedAt}
      where id = ${thing.id}`;
  }
}
```

```ts
// index.ts
import "server-only";
import type { Db } from "@/shared/db";
import { addToThing, type AddToThingInput } from "./application/add-to-thing";
import { SqlThingRepository } from "./infrastructure/sql-thing-repository";

export function <m>(db: Db) {
  const things = new SqlThingRepository(db);
  return {
    addToThing: (input: AddToThingInput) => addToThing({ things }, input),
  };
}
export type { ThingView } from "./application/views";
```

```ts
// client.ts  (nada de server-only, db ou infrastructure aqui)
export type { ThingView } from "./application/views";
export const messages = {
  "<m>.invalid_amount": "Quantidade inválida.",
  "<m>.thing_not_found": "Não encontrado.",
} satisfies Record<`<m>.${string}`, string>;
```

`CLAUDE.md` do módulo (curto): responsabilidade em 1 frase, invariantes,
códigos de erro, tabelas do schema, quem orquestra (normalmente `play`).

## Checklist final

- [ ] `domain/` sem `Date.now()`/`new Date()`, sem db, sem React; `now` vem do input.
- [ ] Erros `DomainError("<m>.<motivo>")` + texto pt-BR em `messages`.
- [ ] Views serializáveis (sem `Date`, sem classes).
- [ ] Primeira migração cria `create schema if not exists <m>;`.
- [ ] Módulo listado em `docs/architecture.md` (árvore de `src/modules`) e nas listas de nomes do `biome.jsonc`.
- [ ] Ligado ao `PlayContext` e aos textos de erro do `play` (`application/pipeline/{context,messages}.ts`).
- [ ] Teste de domínio crítico? Chame o subagente `domain-test-writer`.
- [ ] `npm run typecheck && npm run lint && npm test`; depois `architecture-reviewer`.
