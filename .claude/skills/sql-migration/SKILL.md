---
name: sql-migration
description: Cria e valida uma migração SQL de um módulo (arquivo <YYYYMMDDHHMM>__<module>__<what>.sql) e ajusta o repositório postgres.js correspondente. Use ao criar/alterar tabelas, índices ou constraints, ou ao escrever queries em infrastructure/.
---

# Migração SQL + repositório

Fonte da verdade: [docs/architecture.md § Banco de dados](../../../docs/architecture.md)
e o runner [scripts/db-migrate.ts](../../../scripts/db-migrate.ts).

## 1. Arquivo

- [ ] Local: `src/modules/<m>/infrastructure/migrations/`.
- [ ] Nome: `<YYYYMMDDHHMM>__<m>__<o_que>.sql` (regex do runner:
      `^\d{12}__[a-z0-9_]+__[a-z0-9_]+\.sql$`). Prefixo: `date +%Y%m%d%H%M`.
- [ ] O prefixo define a ordem **global**: tem que ser maior que o de toda
      migração da qual depende (ex.: depois de `identity__create_users`).
      Liste: `ls src/modules/*/infrastructure/migrations/`.
- [ ] **Nunca edite migração aplicada** (o runner compara checksum e aborta).
      Corrija com uma nova migração.
- [ ] Sem `begin`/`commit` no arquivo: o runner já roda todas as pendentes numa transação só (ou entram todas, ou nenhuma).

## 2. Conteúdo

- [ ] Um schema por módulo: `create schema if not exists <m>;` e tabelas
      sempre qualificadas (`<m>.stoves`).
- [ ] `id uuid primary key default uuidv7()` (Postgres 18).
- [ ] `player_id uuid not null references identity.users(id) on delete cascade`
      — é a **única FK entre schemas**. Referência a outro módulo
      (ex.: `placed_item_id`) é só `uuid`, sem FK; consistência fica no `play`.
- [ ] Tempo em `timestamptz`; moedas/contadores em `integer`/`bigint`.
- [ ] Colunas `snake_case`; `not null` por padrão; `check` para invariantes
      simples (ex.: `check (coins >= 0)`, `check (rotation in (0,90,180,270))`).
- [ ] Índice para todo filtro frequente (quase sempre `player_id`); `unique`
      quando a regra exige (ex.: um registro por jogador).
- [ ] Chaves do catálogo (`recipe_key`, `furniture_key`) como `text`, sem FK.
- [ ] Comentário curto no topo explicando o porquê da tabela.

## 3. Validar (sem efeito colateral)

```bash
PGPASSWORD=123 psql -h localhost -U giuseppelanna -d mania_de_cafe -v ON_ERROR_STOP=1 \
  -c 'begin;' -f <arquivo.sql> -c 'rollback;'
```

Depois aplique e confira:

```bash
npm run db:migrate
npm run db:migrate -- --status
```

## 4. Repositório (infrastructure/sql-*-repository.ts)

- [ ] Implementa o port de `application/ports.ts`; recebe `Db` (pool **ou** transação).
- [ ] Só tagged templates: `` db`... where player_id = ${playerId}` ``.
      Proibido `db.unsafe`, concatenar strings ou montar SQL com `+`.
- [ ] Helpers do postgres.js para partes dinâmicas: `${db(obj, "playerId", "coins")}`
      em insert/update, `in ${db(ids)}`, `${db("coluna")}` para identificador.
- [ ] Driver usa `postgres.camel`: escreva `snake_case` no SQL, leia `camelCase`
      no TS (`row.playerId`).
- [ ] `bigint` e `count(*)` chegam como **string**: use `::int` no SQL quando
      couber, ou `Number(row.x)` no mapeamento. Nunca exponha string como número.
- [ ] Linha → tipo de domínio num mapper pequeno (`toStove(row)`) quando os
      formatos divergem.
- [ ] Ação do jogador: a lanchonete já está travada pelo `play`
      (`cafe.lockCafe` = `select ... for update`); não abra transação dentro
      do repositório.
- [ ] Evite N+1: carregue por `player_id` em uma query, não por item em loop.

## 5. Fechar

- [ ] Atualize o `CLAUDE.md` do módulo (tabelas/invariantes).
- [ ] `npm run typecheck && npm run lint`.
- [ ] Peça revisão ao subagente `sql-reviewer`.
