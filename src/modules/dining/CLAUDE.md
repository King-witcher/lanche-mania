# dining — salão: clientes, garçons e popularidade

Simula, no servidor, os clientes que chegaram desde a última sincronização,
quantas porções comeram, quanta gorjeta deixaram e como a nota da casa mudou. Também
contrata garçons.

## Regras (fonte: docs/GDD.md §6)

- Constantes ajustáveis em `domain/rules.ts`, `domain/reputation.ts` e `domain/popularity.ts` (mudou um número: atualize o GDD
  e `docs/decisions.md`).
- Fluxo = `min(lugares, seatsForWaiters) × 5 × tipFactor × inauguração`. `seatsForWaiters` = garçons × 7.
  O garçom limita lugares, não clientes: nada pode cortar o fluxo depois da popularidade, senão ela deixa de valer.
- **Popularidade** (`domain/popularity.ts`) = `starFactor × decorFactor × comfortFactor`, e nunca fica abaixo de 1. `tipFactor` é a raiz dela: multiplica o fluxo
  aqui e, no `play` (`withTip`), as moedas e o XP de cada porção. A decoração chega pronta, em `decorPoints` (do `cafe`): 10 pontos são 1%.
- **Nota da casa** (`domain/reputation.ts`): guardada em 0..100 (`reputation`, no código), mostrada em 1 a 5 estrelas (`formatStars`). Mede só a variedade: a cada
  minuto com comida, anda na direção de `menuStars(pratos diferentes no balcão)` (`afterServingMinute`). Quantos pratos cada nota pede, e quanto ela soma, está em `STAR_STEPS` (catálogo). É por tempo, não por cliente: por
  cliente, um salão grande esqueceria um dia inteiro nos minutos que leva para vender o último prato. A média é de 6 h para subir e de 24 para cair: o último prato sozinho não pode custar mais que o balcão vazio. `MIN_STEP` existe porque uma média nunca chega ao alvo.
  Estrela sai sempre de `reputationStars`, que trunca em décimos (4,999 → 4,9): conta e tela usam o mesmo número.
  `hasHighRating` (4, do catálogo) vale para o dourado na tela, a missão "Casa bem falada" e a Aurora.
- **A lanchonete nunca fecha.** Sem comida ninguém chega: a simulação para ali, e nota, acumulador e contagem da Aurora ficam como estavam.
  O primeiro cliente de todos espera a comida (`arrival_carry` para em 1), porque o tutorial depende dele.
- Inauguração (`crowdAt`): degraus de `GRAND_OPENING`, pelo total já servido.
- `domain/simulate.ts`: passos inteiros de 1 minuto, no máximo 7 dias (o
  excesso é ignorado). A taxa é recalculada a cada passo (a reputação muda).
  Chegadas fracionárias ficam em `arrival_carry`; o resto de passo não
  simulado fica para a próxima (`simulatedUntilMs` vira `last_simulated_at`). Sem nenhum minuto inteiro, nada é gravado.
- Cada cliente pega 1 porção de qualquer balcão com comida, todos com a mesma chance
  (`domain/choose-counter.ts`). O "sorteio" sai do minuto da chegada, nunca de `Math.random`. Favoritos não entram aqui: só
  decidem quem a cena mostra (`Cast`, no `play`).
- `consumption` vem na ordem em que aconteceu, com o `tipFactor` da hora: o mesmo balcão aparece de novo quando a gorjeta muda. As
  porções temperadas saem primeiro, então a ordem importa para quem calcula as moedas.
- Visita da Aurora (`domain/star-visit.ts`; números em `STAR_VISIT`, do catálogo): `star_streak_minutes` conta os minutos
  atendendo com nota alta e **para na meta**, onde a visita está garantida e nada a tira. Antes da meta, deixar de ser alta zera; sem
  comida ou sem lugares, só para de contar. `receiveStarVisit` zera a conta e grava `last_star_visit_at`.
- `servedWithHighRating` (missão "Casa bem falada") e `servedByChoice` (desafios de cardápio variado) contam os mesmos clientes de outros jeitos.
- `dining_state` ainda tem as colunas de quando a casa fechava (`is_open`, `reopened_at`, `closes_when_empty`, `reputation_floor`, `customers_missed_total`), sem uso
  desde 2026-12-25: a versão anterior ainda as lia durante a publicação. Podem sair em uma migração da versão seguinte.

## Invariantes

- **Determinismo**: `simulateDining` é pura. Sem `Math.random`, sem relógio.
  Mesma entrada → mesma saída; simular em uma chamada ou em várias dá o
  mesmo resultado (há teste para isso). Animações do cliente são cosméticas: a cena encena os clientes que `lastSync` reportou.
- Um intervalo é gravado uma única vez: `play` chama o `save` de `previewSimulation` dentro da
  transação com o lock da lanchonete e aplica o resultado na mesma transação. Quem só olha (visita) não chama `save`.

## API pública

`index.ts` (server): `dining(db)` →
- `initDining({ playerId, now })`: idempotente; nota e garçons de `STARTING_STATE`.
- `previewSimulation({ playerId, seats, decorPoints, comfortLevel, counters, now })` → `{ result, view, save }`: o que o salão fez, a `DiningView` depois disso, e a gravação, que só acontece com `save()`. `counters` leva a receita de cada balcão: a nota conta as diferentes.
- Nomes dos garçons: `WAITERS` do catálogo, na ordem de contratação. O nome gravado é o que liga o garçom à sua arte.
- `receiveStarVisit({ playerId, now })` → `true` uma vez, se a visita está garantida e na data. Quem paga e escolhe a hora é o `play`.
- `receiveRating({ playerId, worthMinutes, now })`: 5 estrelas de um vizinho, ou uma sujeira que ele limpou, valem esses minutos com o melhor cardápio.
- `hireWaiter({ playerId, playerLevel, now })` → `{ price, waiter }`; erro `dining.waiter_limit`.
- `getDiningView(playerId)` → `DiningView`.
- `listLastActive(playerIds)`: até quando o salão de cada um foi simulado (quem jogou por último, para os lotes da cidade).
- `diningOver(deps)`: a mesma API sobre outros repositórios, para os testes do `play`.
- Erros: `dining.waiter_limit`, `dining.not_initialized`.

`client.ts`: tipos de view, `customersPerHour` (a cena anima clientes com
ela), `hallBreakdown` (a tela mostra os mesmos números da conta), `crowdAt`, `seatsForWaiters`, `SEATS_PER_WAITER`, `menuStars`, `menuReputation`,
`reputationStars`, `hasHighRating`, `MAX_STARS`, `visitDueAtMs`, `NO_STAR_VISIT`, `formatStars`,
`messages` (pt-BR por código de erro), `<ReputationBadge reputation />`.

## O que este módulo NÃO faz

- Não conta lugares nem mede a decoração (o `play` calcula a partir do `cafe`).
- Não guarda porções dos balcões: recebe `counters` e devolve `consumption`;
  o `play` desconta no `kitchen`.
- Não mexe em moedas: devolve `consumption` (o `kitchen` diz por quanto cada porção saiu) e `price`; o `play` credita ou
  debita no `economy` e conta `customers_served` nas missões.
