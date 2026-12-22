# Registro de decisões

Formato: data — decisão — motivo. Mais recente no topo.

## 2026-12-21 — Salão: a animação encena os clientes reais

**Problema:** a cena gerava clientes por conta própria (um a cada 4–20 s),
enquanto o servidor, com 4 lugares e reputação 50, recebe ~15 clientes/h (um
a cada ~4 min). O jogador via gente chegando, esperando e indo embora sem
que o balcão baixasse nem as moedas subissem, e o garçom não levava nada:
parecia que precisava servir à mão.

**Decisão:** a cena só encena os clientes que a última sincronização
reportou (`lastSync.customersServed` / `customersMissed`, até 8 e 2 por
vez). O garçom busca o prato no balcão e leva à mesa; o balão do cliente
mostra o prato que ele pediu. Sync de fundo de 30 s → 15 s, para a cena
ficar perto do servidor.

**Alternativa descartada:** manter clientes "de ambiente" pela taxa (mente
para o jogador) ou prever no navegador as chegadas exatas a partir de
`arrival_carry` (mais preciso, mas duplica a regra da simulação no cliente).

## 2026-12-21 — Balanceamento: receitas iniciais e custos

**Problema** (skill `balance-economy`, 2 fogões, 4 lugares, 1 garçom):
com check-in a cada 4 h, todas as receitas dos níveis 1–2 estragavam
(freshMs de 30 min a 3 h) e o jogador casual não subia do nível 1. Custos de
40–50% do bruto deixavam o lucro apertado quando o salão é o gargalo; jogando
ativo, o nível 15 chegava em ~28 h.

**Decisão** (escolhida pelo usuário: alongar e reequilibrar):

| Receita | freshMs antes → depois | custo antes → depois |
|---|---|---|
| Café coado | 30 min → 4 h | 5 → 5 |
| Pão de queijo | 1 h → 6 h | 20 → 12 |
| Brigadeiro | 2 h → 8 h | 30 → 22 |
| Misto quente | 3 h → 10 h | 40 → 27 |
| Bolo de cenoura | 6 h → 12 h | 80 → 60 |
| Coxinha | 8 h → 16 h | 120 → 90 |
| Pudim | 12 h → 18 h | 150 → 110 |
| Lasanha | 16 h → 1 d | 250 → 170 |
| Torta de limão | 1 d → 1 d | 300 → 220 |
| Feijoada | 2 d → 2 d | 450 → 380 |

- Custo ≈ 30% do bruto em todas as receitas.
- Curva de XP `5 × (N² − 1)` → `8 × (N² − 1)`.

**Efeito:** check-in de 4 h: nenhuma receita estraga, 8–83 moedas/h;
check-in noturno de 10 h: do misto quente para cima nada estraga; jogando
ativo (a cada 15 min), nível 15 em ~45 h (antes ~28 h); check-in de 4 h,
nível 15 em ~8 dias.

**Alternativa descartada:** manter fiel ao gênero (receitas curtas só para
quem joga ativo).

## 2026-12-21 — Rodada inicial

| Tema | Decisão | Motivo / alternativa descartada |
|---|---|---|
| Identidade | Jogo original "Lanche Mania", inspirado no gênero, sem nome, arte, personagens ou visual de jogos existentes | Mecânicas do gênero, casca própria |
| Tempo | Tempo real, progresso offline calculado por timestamps | Ritmo de "voltar mais tarde"; tempo acelerado descartado |
| Prato estragando | Sim: janela `freshMs` por receita, depois estraga e precisa limpar | Planejamento é parte do gênero |
| Preparo | Etapas com cliques (1–4 por receita) antes de cozinhar | Mais fiel ao gênero que clique único |
| Clientes | Animação cosmética no cliente, cálculo autoritativo e determinístico no servidor | Evita trapaça e permite progresso offline |
| Social | Fora da v1, modelagem por `player_id` preparada | Chegar rápido ao jogável |
| Economia | Moedas + premium (Grãos de Ouro) ganho só jogando | Sem dinheiro real |
| Escopo v1 | Núcleo + editor de layout + ampliação + reputação + missões | — |
| Render | PixiJS (cena) + React/Tailwind (UI) | Phaser impõe estrutura própria; DOM/CSS não escala |
| Arte | Placeholders por código, `visual.sprite` para trocar depois | — |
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
