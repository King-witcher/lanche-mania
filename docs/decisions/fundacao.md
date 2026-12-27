# Decisões: Fundação e organização

[Índice de decisões](../decisions.md). Mais recente no topo.

## 2026-12-27 — Menos idas ao banco e pastas do play

**Problema** (levantado pelo usuário): ações ainda faziam consultas demais, e o código crescia sem revisão. O `play` tinha 32 arquivos soltos misturando
contas, contratos e pipeline.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Resgatar tudo | Prêmios pagos em lote: todas as missões e desafios prontos de uma vez | O número de consultas não cresce mais com o de missões |
| Encher a cozinha | O que se junta na fila dos fogões vai em um pedido; passo recusado sai e os outros valem | 12 fogões: 396 → 66 consultas |
| Olhar um vizinho | Transação só de leitura, sem lock, no lugar de simular e desfazer | Com o dono ocupado, de 1,8 s para 0,17 s. Ninguém espera por ninguém |
| Relógio da tela | Fora da raiz (`ui/clock/`): só quem mostra a hora redesenha | Antes, a tela inteira redesenhava quatro vezes por segundo |
| Pastas do `play` | `domain/` para contas puras; `contracts/`, `pipeline/`, `lookups/`, `effects/` e `use-cases/<assunto>/` em `application/`; regras em um `CLAUDE.md` perto do código | Achar o arquivo de primeira, e ler só as regras do que se vai mexer |
| Tirar vizinhos, cartas e presentes da resposta de cada ação | Descartado | Quebraria abas abertas durante a publicação, e o ganho é pequeno: essas leituras vão juntas |

## 2026-12-22 — Menos idas ao banco por ação

**Problema** (levantado pelo usuário): na Vercel, "Salvando..." levava vários segundos. Uma ação fazia
82 consultas, uma depois da outra, e o servidor estava longe do banco.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Leituras repetidas | O repositório lembra o que leu na transação (`Memo`) e esquece ao gravar | 82 → 44 consultas sem mexer nos casos de uso. Passar o estado de mão em mão descartado: mudaria a assinatura de quase todos |
| Leituras independentes | Vão juntas, em `Promise.all`; `loadWorld` pede o estado de uma vez | Com 120 ms até o banco, mover um móvel foi de 9,8 s para 2,4 s. Uma consulta única com tudo descartada: cruzaria os schemas dos módulos |
| Conexão parada na Vercel | Fecha depois de 30 s (antes, 10 s) | A sync é a cada 15 s: com 10 s, cada uma abria conexão nova, que é bem mais lenta na primeira vez |

## 2026-12-22 — Só Biome, sem ESLint nem Prettier

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Lint e formatação | Só o Biome (`biome.jsonc`), com avisos contando como erro | Escolha do usuário: uma ferramenta só |
| Fronteiras entre módulos | As mesmas do ESLint, em `noRestrictedImports` | Continuam automáticas |
| Custo aceito | Saem as regras do React Compiler que vinham no pacote do Next para ESLint | O Biome não tem equivalentes para todas; as de hooks (ordem e dependências) continuam |

## 2026-12-22 — Também na internet: Vercel + Supabase

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Banco | Supabase (Postgres 17), com `uuidv7()` criada por migração quando falta | Escolha do usuário. Trocar o tipo dos ids descartado: mexeria em todos os módulos |
| Conexão | Session pooler; na Vercel, até 3 conexões por instância | O transaction pooler pode travar com o `postgres.js` |
| Vizinho Claude | Não joga na Vercel | Lá o servidor não fica ligado. Em casa, nada muda |
| Cadastro | `INVITE_CODE` opcional | Na internet qualquer um criaria conta; em casa segue aberto |

## 2026-12-22 — Arquivos grandes divididos por assunto

**Problema** (levantado pelo usuário): `decisions.md`, a tela de jogo e a camada de personagens
da cena cresceram demais para ler e mudar com segurança.

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Decisões | Um arquivo por tema em `docs/decisions/`; `decisions.md` vira o índice | Quem mexe em um assunto lê só ele, e as referências antigas a `decisions.md` seguem valendo. Um arquivo por decisão descartado: dezenas de arquivos curtos e nenhum lugar com o assunto inteiro |
| Tela de jogo | `GameScreen` monta cena e HUD; o que abre por cima fica em `ui/overlays/` | Painel novo não mexe mais na tela |
| Pessoas na cena | `Customers`, `WaiterCrew` e `Arrivals`, coordenados por `ActorLayer` | Clientes e garçons mudam por motivos diferentes |
| O que fica inteiro | GDD, `characters.md`, `recipes.ts`, `characters.ts` | São longos, mas uniformes e com seções claras. O código cita o GDD por seção (§) |

## 2026-12-21 — Rodada inicial

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Identidade | Jogo original "Lanche Mania", inspirado no gênero, sem nome, arte, personagens ou visual de jogos existentes | Mecânicas do gênero, casca própria |
| Tempo | Tempo real, progresso offline calculado por timestamps | Ritmo de "voltar mais tarde"; tempo acelerado descartado |
| Prato estragando | Sim: janela `freshMs` por receita, depois estraga e precisa limpar | Planejamento é parte do gênero |
| Preparo | Etapas com cliques (1–4 por receita) antes de cozinhar | Mais fiel ao gênero que clique único |
| Clientes | Animação cosmética no cliente, cálculo autoritativo e determinístico no servidor | Evita trapaça e permite progresso offline |
| Social | Fora da v1, modelagem por `player_id` preparada (revista em 2026-12-21, "Vizinhos") | Chegar rápido ao jogável |
| Economia | Moedas + premium (Grãos de Ouro) ganho só jogando | Sem dinheiro real |
| Escopo v1 | Núcleo + editor de layout + ampliação + reputação + missões | — |
| Render | PixiJS (cena) + React/Tailwind (UI) | Phaser impõe estrutura própria; DOM/CSS não escala |
| Arte | Sprites PNG cartoon chapado em `public/sprites/` via `visual.sprite` (revista em 2026-12-22) | Placeholders por código como reserva |
| Plataforma | Desktop primeiro, funcional no mobile | — |
| Rede | Jogo acessível na rede local (`npm run dev:lan`) | Jogar em PCs diferentes |
| Banco | postgres.js, SQL na mão, sem ORM | Controle fino de queries e desempenho |
| Migrações | `.sql` por módulo + runner próprio com checksum | Zero dependência |
| Auth | Implementação própria (scrypt + sessão no banco), porta para OAuth | Controle total; Discord/Google/OIDC depois |
| Login v1 | Usuário + senha, cadastro aberto | — |
| Pacotes | npm | — |
| Idioma | Código em inglês; jogo e docs em pt-BR | — |
| Arquitetura | Hexagonal pragmática por módulo; `play` orquestra módulos | Estrita gera cerimônia demais; slice simples estrutura de menos |
| Testes | Mínimo: Vitest nas regras de domínio críticas | — |
| Música | Loop sintetizado com Web Audio (`play/ui/audio/`), partitura em código; harmonia de café jazz comum (I–VI7–ii–V, iv emprestado na ponte), melodia original | Sem arquivos/licenças e tamanho zero; inspirado no clima do gênero sem copiar melodia de jogo existente. Arquivo de áudio gravado descartado por ora |
| Fluxo com Claude | CLAUDE.md raiz + por módulo, skills, subagentes | Hooks e docs vivos não pedidos (GDD/decisões mantidos como referência leve) |
