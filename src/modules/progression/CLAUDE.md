# Módulo `progression`: XP, níveis, missões, desafios, raspadinha e boost de XP

Dono do **XP/nível** do jogador e do **progresso das missões** (caminho guiado do
catálogo `MISSIONS`) e da **raspadinha** do dia (`loyalty` no código: já foi um cartão fidelidade) e dos **desafios** (do dia, com prazo e especiais). Regras do jogo: GDD seção 7.

## Invariantes

- Nível = maior N com `xp >= xpToReachLevel(N)` (catálogo). Não há nível máximo:
  o jogo não tem fim, e níveis sem conteúdo ainda só pagam a recompensa. O nível nunca desce.
- O XP fica na coluna `total_xp`: o nome mudou para o código de antes da inflação de 10× falhar em vez de gravar níveis errados.
- Missão nova entre as lições (`LESSONS`) deixa o veterano sem desafios até concluí-la: a migração precisa gravá-la como feita para ele.
- `addXp` devolve `levelsGained` (cada nível com `levelRewardFor`), mesmo
  ganhando vários de uma vez.
- **Até `MISSION_SLOTS` missões em andamento**, na ordem do array `MISSIONS`:
  `missionsToOpen` (`domain/mission-path.ts`) escolhe as primeiras ainda não
  concluídas. Concluída libera a vaga antes do resgate. A primeira missão do
  catálogo fica sozinha até ser resgatada. A fila para na primeira missão que
  o nível não permite, mas nunca fica vazia antes do fim. Missão inserida no
  meio do catálogo chega também a quem já passou dali, quando houver vaga. Só
  tem linha em `progression.mission_progress` a missão que já abriu.
- **Missão `guided`** (ensina algo depois das lições) abre assim que o nível permite e não ocupa vaga.
- **Só `recordEvents` abre missões**, em laço: a que abre já concluída abre
  outra. Roda depois do lock da lanchonete.
- `missionUnlockLevel(goal)` diz o nível que libera a meta. O teste do caminho
  (`mission-requirements.test.ts`) garante que nenhuma missão pede algo de
  nível maior que o certo até ali: se falhar, corrija o catálogo, não o teste.
- `progression.event_tallies` guarda o total de cada evento desde o começo
  (por tipo e assunto: receita, tipo de móvel), haja ou não missão ativa.
- Metas por evento leem esses totais: o que foi feito antes de a missão abrir
  conta, e ela pode abrir já concluída;
  `cook_variety` conta receitas distintas já servidas;
  `serve_at_five_stars` soma `served_at_five_stars`, os clientes que comeram e deixaram a nota em 5,0;
  `season_servings` soma `servings_seasoned`, as porções temperadas no balcão, e `use_potions` soma `potion_used`;
  `schedule_closing` soma `closing_scheduled`;
  `reach_level`, `expand_cafe` e `have_seats` espelham `WorldFacts` (avaliados mesmo sem
  eventos). Progresso é limitado ao alvo e nunca diminui.
- Concluída (`completed_at`) → aguarda resgate manual. Resgatada
  (`claimed_at`) → sai da view.
- `initProgress` é idempotente e roda antes dos locks: só insere linhas que
  faltam, nunca trava nem atualiza. Por isso não abre missão: o `play` chama
  `recordEvents` em toda ação, depois do lock e da sync.
- **Raspadinha**: `progression.loyalty_cards` guarda as casas que contam
  (`stamps`), o instante da última e o que as do último cartão pagaram (`card_rewards`, porque
  o prêmio segue o nível do dia); cartão, posição e prêmio da próxima saem do total
  (`stampPlace`, `loyaltyReward` do catálogo). Sem linha = nada raspado. Um
  por dia, que vira às 4 h de Brasília (`domain/loyalty.ts`); pular um dia volta o
  cartão em andamento à casa 1 (`stampsKept`), sem mexer nos completos. A linha só muda na próxima raspada: leia sempre por `stampsKept`. `stampLoyaltyCard` lê e grava sem trava própria: exige o lock da
  lanchonete.
- **Boost de XP** (`domain/xp-boost.ts`, tabela `progression.xp_boosts`): conta **porções**, não tempo, então a sync
  não precisa saber quando ele acaba. `spendXpBoost` recebe as vendas da sync e as devolve com o XP que valem; a que só foi
  coberta em parte volta como duas (some as porções, não conte as linhas). `buyXpBoost` e `spendXpBoost` leem e gravam
  sem trava própria: exigem o lock da lanchonete. XP de missão e de vizinho não passa por aqui.

- **Desafios** (`domain/challenges/`, tabela `progression.challenges`): `challenge-goals.ts` lista o que o jogador
  pode receber, `draw-challenges.ts` sorteia (semente = jogador + dia, então o sorteio é repetível) e
  `challenge-progress.ts` conta. Meta e prêmio são gravados prontos no sorteio; do catálogo só vêm os textos (`challenge_key`).
- Diferente das missões, desafio **não lê `event_tallies`**: só conta os eventos que chegam com ele aberto. Os
  eventos que só interessam a eles (`dish_sold`, `customers_missed`...) não viram total. A ordem dos eventos
  importa: em "clientes seguidos", quem comeu vem antes de quem não achou comida.
- `openChallenges` vence os antigos e sorteia os novos. Roda **depois** da sync e do `recordEvents`, e só na ação do próprio
  jogador (nunca na visita de um vizinho): o que o salão vendeu na ausência conta para os desafios que ele deixou abertos.
  Vencido, só recebe os `lateEvents` (o que o salão fez).
  Concluído nunca vence. Nada abre antes de `finishedLessons`.
- Tipo de meta novo: `ChallengeGoal` + `ChallengeAsk` (catálogo) → casos em `goalsFor` e `afterEvent`. O `goal` fica no banco: não renomeie.

## API pública

Server (`@/modules/progression`): `progression(db)` →
- `initProgress({ playerId, now }): Promise<void>`
- `grantXp({ playerId, amount, now }): Promise<{ xp, level, levelsGained: { level, reward: { coins, premium } }[] }>`
- `recordEvents({ playerId, events: ProgressEvent[], facts: WorldFacts, now }): Promise<{ completedMissionKeys, completedChallenges }>` (títulos, no caso dos desafios)
- `claimMission({ playerId, missionKey, now }): Promise<{ reward: { coins, premium, xp } }>`
- `openChallenges({ playerId, describePlayer, now }): Promise<void>`
- `claimChallenge({ playerId, challengeId, now }): Promise<{ key, reward: { coins, premium } }>`
- `getChallengesView(playerId): Promise<ChallengeView[]>`
- `getLevel(playerId): Promise<number>`
- `getProgressView(playerId): Promise<ProgressView>` (`learning`: ainda nas missões que ensinam)
- `stampLoyaltyCard({ playerId, playerLevel, now }): Promise<{ card, stamp, reward: { coins, premium } }>`
- `getLoyaltyView(playerId, now): Promise<LoyaltyView>`
- `buyXpBoost({ playerId, packKey, playerLevel, now }): Promise<{ price }>` (pacotes em `XP_BOOST_PACKS`, do catálogo)
- `spendXpBoost({ playerId, sales }): Promise<sales>` (cada venda com `servings` e `xpPerServing`)
- `getXpBoostView(playerId, now): Promise<XpBoostView>`
- `listLevels(playerIds): Promise<PlayerLevel[]>` (só quem tem progresso; usado na lista de vizinhos)

Client (`@/modules/progression/client`): tipos (`ProgressView`, `LoyaltyView`, `XpBoostView`,
`MissionView`, `ProgressEvent`, `WorldFacts`, `XpGain`), `levelForXp`, `missionUnlockLevel`,
`messages`, componentes `XpBar`, `MissionsPanel`, `ChallengeList`, `LoyaltyCard` e `MissionReward` (apresentacionais, sem
fetch: ações chegam por props).

## Erros (`DomainError`)

`progression.invalid_xp`, `progression.not_initialized`,
`progression.unknown_mission`, `progression.mission_not_completed`,
`progression.mission_already_claimed`,
`progression.already_stamped_today`, `progression.unknown_challenge`,
`progression.challenge_not_completed`, `progression.challenge_already_claimed`,
`progression.unknown_boost`, `progression.boost_locked`, `progression.boost_bought_today`. Código novo → `domain/errors.ts` e
`ui/messages.ts`.

## O que este módulo NÃO faz (é do `play`)

- Não paga recompensas: `grantXp` só informa `levelsGained` e
  `claimMission`, `claimChallenge` e `stampLoyaltyCard` só devolvem `reward` (e `buyXpBoost`, o `price`). O `play` credita moedas/premium no
  `economy`, chama `grantXp(reward.xp)` e depois `recordEvents` (eventos
  vazios + fatos atuais) para avaliar metas de nível e abrir as próximas missões.
- Não descobre fatos do mundo: o `play` monta `WorldFacts` (nível, tier de
  ampliação do `cafe`) e converte ações de outros módulos em `ProgressEvent`.
- Não abre transação; `grantXp` trava a linha (`for update`) do jogador.
