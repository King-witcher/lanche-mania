# Fluxo de trabalho com Claude Code

Como as peças de `.claude/` e os `CLAUDE.md` se encaixam. As regras em si
estão em [GDD.md](GDD.md), [architecture.md](architecture.md) e
[decisions.md](decisions.md); aqui só o "como usar".

## Peças

| Peça | Onde | Papel |
|---|---|---|
| `CLAUDE.md` raiz | `/CLAUDE.md` | Regras inegociáveis e comandos; carregado em toda sessão |
| `CLAUDE.md` do módulo | `src/modules/<m>/CLAUDE.md` | Invariantes, erros e tabelas do módulo; carregado ao tocar o módulo. No `play`, também um por área (cena, visita, guia...) |
| Skills | `.claude/skills/<nome>/SKILL.md` | Receitas passo a passo; o Claude ativa sozinho pela descrição, ou você chama `/<nome>` |
| Subagentes | `.claude/agents/<nome>.md` | Revisores/escritores com contexto próprio; devolvem só o resultado |
| Permissões | `.claude/settings.json` | Libera sem pergunta: typecheck, lint, test, vitest, tsc, biome lint, db:migrate. `psql` continua pedindo |

## Skills

| Skill | Quando usar |
|---|---|
| `new-module` | Funcionalidade nova que não cabe em módulo existente |
| `sql-migration` | Criar/alterar tabela, índice, constraint ou query de repositório |
| `catalog-content` | Novo prato, móvel, piso/parede, ampliação, missão; mudar preço/tempo |
| `cross-module-use-case` | Ação do jogador que envolve 2+ módulos (sempre no `play`) |
| `balance-economy` | Jogo rápido/lento demais; antes de mexer em números em lote |
| `record-decision` | Escolha entre alternativas, regra nova, algo deixado de fora |
| `generate-art` | Qualquer imagem nova (sprite, textura, cenário, ícone), feita com o Codex; também dentro de outra skill |
| `commit-releases` | Fechar uma versão: as notas de `patch-notes/` viram o modal "O que mudou". O commit é do usuário |

## Subagentes

| Subagente | Quando invocar | Edita? |
|---|---|---|
| `game-design-keeper` | Antes de implementar mecânica nova; depois de mudar regra/catálogo/textos | Não |
| `domain-test-writer` | Depois de criar/mudar regra crítica de domínio | Só `*.test.ts` |
| `architecture-reviewer` | Ao terminar qualquer mudança em `src/` | Não |
| `sql-reviewer` | Depois de migração, repositório ou caso de uso transacional | Não (só EXPLAIN) |

Revisores rodam em paralelo sem problema: peça os dois na mesma mensagem.

## Loop sugerido para uma feature

1. **GDD**: a regra está descrita? Se não, escreva/ajuste a seção.
2. **Decisão**: houve escolha? `record-decision`. Dúvida de design →
   `game-design-keeper` sobre a proposta.
3. **Skill**: use a que cobre a tarefa (`new-module`, `sql-migration`,
   `cross-module-use-case`, `catalog-content`).
4. **Implementar**: domínio puro → caso de uso → repositório → `play` → UI.
5. **Testes**: `domain-test-writer` nas regras críticas.
6. **Revisão**: `architecture-reviewer` (+ `sql-reviewer` se teve SQL);
   aplique os achados ALTA/MÉDIA.
7. **Nota**: é novidade que empolga o jogador? Escreva em [patch-notes/](../patch-notes/README.md).
8. **Fechar**: `npm run typecheck && npm run lint && npm test`.

## Exemplos de prompt

- "Quero que pratos no balcão estraguem depois de 1 dia. Confira com o
  game-design-keeper se isso conflita com o GDD, registre a decisão e implemente."
- "Adicione a receita 'Pastel de feira' no nível 3 e mostre a tabela de sanidade."
- "Use balance-economy: com check-in a cada 8 h, quanto tempo até o nível 10?
  Proponha ajustes para ficar em ~1 semana."
- "Crie a ação 'vender móvel' no play (reembolso de 50%, balcão com porções
  não pode ser vendido)."
- "Crie a migração para guardar o histórico de clientes atendidos por dia."
- "Rode o architecture-reviewer e o sql-reviewer em paralelo sobre o que mudou."
- "Escreva testes de domínio para a simulação do salão."
- "Feche uma versão com o que está em patch-notes."

## Dicas

- Tarefas grandes: peça um plano primeiro e aprove antes de codar.
- Scripts descartáveis (análises, balanceamento) vão no scratchpad da
  sessão, nunca no repo.
- Ao criar uma skill ou subagente novo, aponte para os docs em vez de
  copiar regras, e atualize esta página.
