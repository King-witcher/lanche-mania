# dining — salão: clientes, garçons e reputação

Simula, no servidor, os clientes que chegaram desde a última sincronização,
quantas porções comeram, quanto pagaram e como a reputação mudou. Também
contrata garçons.

## Regras (fonte: docs/GDD.md §6)

- Constantes ajustáveis em `domain/rules.ts` e `domain/reputation.ts` (mudou um número: atualize o GDD
  e `docs/decisions.md`).
- Fluxo = `min(lugares, seatsForWaiters) × 5 × reputationFactor × decorFactor × comfortFactor × movimento × inauguração`.
  `seatsForWaiters` = garçons × 7.
  `decorBonus` é logarítmica, sem teto (`DECOR_CURVE`), e `decorFactor = √(1 + decorBonus)`; `comfortFactor` faz o mesmo com o bônus do
  `comfortLevel` (`COMFORT_LEVELS`). A outra metade dos dois é o que cada cliente paga e dá de XP a mais: `roomFactor` (o produto), aplicado pelo `play`. Inauguração (`crowdAt`): degraus de `GRAND_OPENING` (3×, 2×, 1,5×, normal), pelo total já servido. O primeiro cliente de todos espera a comida (`arrival_carry` para em 1), porque o tutorial depende dele. Conjuntos já vêm somados em `decorScore` (do `cafe`).
  O garçom limita lugares, não clientes: nada pode cortar o fluxo depois dos
  multiplicadores, senão reputação e decoração deixam de valer.
- `domain/simulate.ts`: passos inteiros de 1 minuto, no máximo 7 dias (o
  excesso é ignorado). A taxa é recalculada a cada passo (a reputação muda).
  Chegadas fracionárias ficam em `arrival_carry`; o resto de passo não
  simulado fica para a próxima (`simulatedUntilMs` vira `last_simulated_at`).
- Cada cliente pega 1 porção de qualquer balcão com comida, todos com a mesma chance
  (`domain/choose-counter.ts`), paga `pricePerServing` e avalia bem. O "sorteio" sai
  do minuto da chegada, nunca de `Math.random`. Favoritos não entram aqui: só
  decidem quem a cena mostra (`Cast`, no `play`).
  Sem comida: vai embora e avalia mal.
- Reputação: guardada em 0..100, mostrada em 1 a 5 estrelas (`formatStars`). É uma
  média móvel das avaliações; `reputationFactor` vale ×1 em 4 estrelas (75).
  Estrela sai sempre de `reputationStars`, que trunca em décimos (4,999 → 4,9): conta e
  tela usam o mesmo número. `MIN_GAIN` existe porque a média sozinha nunca chegaria a 5.
- `forgivesNoFood` (vem do `play`, até `FORGIVING_LEVELS`): quem não acha comida não avalia e conta em `customersForgiven`, não em `customersMissed`.
  O total gravado (`customers_missed_total`) soma os dois: é o que a cena encena.
- Aberta ou fechada (`domain/opening.ts`): fechada, `movementAt` é 0 (ninguém chega, a nota congela e o
  relógio do salão anda); reaberta, vai de 25% a 100% em `WARM_UP_MS`. Abrir a que já
  está aberta não faz nada: senão zeraria a contagem.
- Fechamento agendado (`closesWhenEmpty`, só com ela aberta): `simulateDining` fecha logo depois da última
  porção, no meio da janela se for o caso, antes de alguém achar o balcão vazio (`closedBecause: "scheduled"` no resultado).
  Fechar ou abrir apaga o agendamento.
- Queda máxima de 2 estrelas por período sem comida: `reputation_floor` guarda o piso
  entre simulações (o salão roda em janelas curtas) e volta a null quando alguém come. No piso
  (`isAtFloor`, em estrelas mostradas) ela fecha (`closedBecause: "reputation_limit"`); reaberta sem
  comida, o piso continua e ela fecha no próximo cliente.

- Visita da Aurora (`domain/star-visit.ts`; números em `STAR_VISIT`, do catálogo): `star_streak_minutes` conta os minutos
  simulados com 5,0 e **para na meta**, onde a visita está garantida e nada a tira. Antes da meta, nota abaixo de 5,0 ou
  fechamento zera; sem lugares, só para de contar. `receiveStarVisit` zera a conta e grava `last_star_visit_at`.
  `servedAtFiveStars` (missão "Cinco estrelas") conta quem comeu e deixou a nota em 5,0.

## Invariantes

- **Determinismo**: `simulateDining` é pura. Sem `Math.random`, sem relógio.
  Mesma entrada → mesma saída; simular em uma chamada ou em várias dá o
  mesmo resultado (há teste para isso). Animações do cliente são cosméticas: a cena encena os clientes que `lastSync` reportou.
- A simulação de um intervalo roda uma única vez: `play` a chama dentro da
  transação com o lock da lanchonete e aplica o resultado na mesma transação.
- `opening` vale para a janela inteira simulada (só os fechamentos automáticos agem no meio dela): simule até `now` antes de
  `setOpen` e `scheduleClosing` (o pipeline do `play` já faz).

## API pública

`index.ts` (server): `dining(db)` →
- `initDining({ playerId, now })`: idempotente; reputação e garçons de `STARTING_STATE`.
- `simulate({ playerId, seats, decorScore, comfortLevel, counters, forgivesNoFood, now })` → `DiningSimulationResult`.
- Nomes dos garçons: `WAITERS` do catálogo, na ordem de contratação. O nome gravado é o que liga o garçom à sua arte.
- `setOpen({ playerId, isOpen, now })`: fecha ou abre a lanchonete.
- `scheduleClosing({ playerId, closesWhenEmpty, now })`: agenda (ou cancela) fechar quando a comida acabar; fechada, não faz nada. Devolve se ficou agendado.
- `receiveStarVisit({ playerId, now })` → `true` uma vez, se a visita está garantida, na data e com a lanchonete aberta. Quem paga e escolhe a hora é o `play`.
- `receiveRating({ playerId, worth, now })`: 5 estrelas de um vizinho, ou uma sujeira que ele limpou, valem `worth` clientes satisfeitos; não mexe no piso do período sem comida.
- `hireWaiter({ playerId, playerLevel, now })` → `{ price, waiter }`; erro `dining.waiter_limit`.
- `getDiningView(playerId)` → `DiningView`; `getOpening(playerId)` → só se está aberta (a presença pergunta a cada segundo).
- `listLastActive(playerIds)`: até quando o salão de cada um foi simulado (quem jogou por último, para os lotes da cidade).
- Erros: `dining.waiter_limit`, `dining.not_initialized`, `dining.closed` (lançado pelo `play` quando um vizinho pede comida ou ajuda).

`client.ts`: tipos de view, `customersPerHour` (a cena anima clientes com
ela), `movementAt`, `decorFactor`, `roomFactor`, `reputationFactor`, `visitDueAtMs`, `hallBreakdown` (a tela mostra os mesmos números da conta), `formatStars`, `messages` (pt-BR por código de erro), `<ReputationBadge reputation />`.

## O que este módulo NÃO faz

- Não conta lugares nem decoração (o `play` calcula a partir do `cafe`).
- Não guarda porções dos balcões: recebe `counters` e devolve `consumption`;
  o `play` desconta no `kitchen`.
- Não mexe em moedas: devolve `consumption` (o `kitchen` diz por quanto cada porção saiu) e `price`; o `play` credita ou
  debita no `economy` e conta `customers_served` nas missões.
