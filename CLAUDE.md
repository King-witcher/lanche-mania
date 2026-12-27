# Lanche Mania

Jogo de gerenciamento de lanchonete em tempo real (Next.js 16 + Postgres +
PixiJS), para jogar em casa na rede local.

@AGENTS.md

## Leia antes de mudar algo

- O quê: [docs/GDD.md](docs/GDD.md), as regras do jogo
- Quem: [docs/characters.md](docs/characters.md), os personagens: voz, relações, visual e como escrever falas
- Como: [docs/architecture.md](docs/architecture.md), as camadas, fronteiras e o fluxo de uma ação
- Por quê: [docs/decisions.md](docs/decisions.md), o índice das decisões (um arquivo por tema em `docs/decisions/`)
- Cada módulo tem um `CLAUDE.md` com suas invariantes: leia o do módulo que for tocar. O `play` tem outros, dentro das pastas.

## Comandos

```bash
npm run dev          # localhost:3000
npm run dev:lan      # acessível na rede local
npm run db:migrate   # aplica migrações pendentes no banco local (-- --status para listar); em produção, o build da Vercel já aplica
npm test             # vitest (regras de domínio)
npm run typecheck
npm run lint         # biome (não há ESLint nem Prettier)
npm run format       # biome, reescreve os arquivos
```

Banco de dev: `mania_de_cafe` local (veja `.env.local` / `.env.example`).

## Regras inegociáveis

1. **Organização por domínio** em `src/modules/<m>/{domain,application,infrastructure,ui}`.
   Nunca crie pastas globais por tipo (`components/`, `hooks/`, `services/`).
2. **Fronteiras**: de fora de um módulo, importe só `@/modules/<m>` (server) ou
   `@/modules/<m>/client`. Módulos de jogo não importam uns aos outros (só
   `catalog` e `shared`); o que cruza módulos é caso de uso do `play`.
3. **Domain é puro**: sem I/O, sem React, sem `Date.now()`/`new Date()`. `now`
   chega pelo input. Regra violada lança `DomainError("<modulo>.<motivo>")`.
4. **Servidor é a verdade**: economia, tempo e simulação só no servidor. O
   cliente anima e prevê contadores, nunca decide.
5. **SQL na mão** com postgres.js tagged templates; nada de ORM nem
   concatenação de strings. Uma ação do jogador roda em uma transação com
   lock da lanchonete do jogador.
6. **Migração aplicada nunca é editada**: crie uma nova.
7. **Idioma**: identificadores em inglês; textos para o jogador e docs em pt-BR.
8. **Conteúdo do jogo** (receitas, móveis, preços, tempos) vive em
   `src/modules/catalog/content/`. Chaves (`key`) são persistidas: não renomeie.
   **O jogo não tem fim**: não aperte conteúdo novo até o nível mais alto de hoje, espalhe também para depois dele.
9. Arquivos curtos e legíveis: um caso de uso por arquivo, nomes descritivos,
   comentários só para o "porquê".
10. Jogo original: não copie nome, arte, personagens ou visual de jogos existentes.
11. **Imagens saem do Codex**: precisou de sprite, textura ou ícone, mesmo no
    meio de outra skill, use a skill `generate-art` (tem o estilo e a referência).

## Fluxo de trabalho com Claude

- Guia completo (quando usar cada skill/subagente, loop de uma feature):
  [docs/claude-workflow.md](docs/claude-workflow.md).
- Skills em `.claude/skills/`: novo módulo, migração SQL, conteúdo de
  catálogo, caso de uso entre módulos, balanceamento, registrar decisão, gerar arte, fechar versão.
- Subagentes em `.claude/agents/`: `architecture-reviewer`,
  `game-design-keeper`, `sql-reviewer`, `domain-test-writer`.
- Mudou regra de jogo: atualize o GDD e registre a decisão (skill `record-decision`).
- Criou uma novidade que empolga (prato, evento, mecânica nova ou refeita): escreva a nota em `patch-notes/`
  ([quando e como](patch-notes/README.md)).
- Antes de concluir uma tarefa: `npm run typecheck && npm run lint && npm test`.
