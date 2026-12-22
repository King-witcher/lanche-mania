# Módulo `progression`: XP, níveis e missões

Dono do **XP/nível** do jogador e do **progresso das missões** (caminho guiado do
catálogo `MISSIONS`). Regras do jogo: GDD seção 7.

## Invariantes

- Nível = maior N `<= MAX_LEVEL` com `xp >= xpToReachLevel(N)` (catálogo).
  XP continua acumulando no nível máximo; o nível nunca desce.
- `addXp` devolve `levelsGained` (cada nível com `levelRewardFor`), mesmo
  ganhando vários de uma vez.
- **Uma missão aberta por vez**, na ordem do array `MISSIONS`: a próxima é a
  primeira ainda não resgatada (`nextMission`). Missão inserida no meio do
  catálogo chega também a quem já passou dali. Só tem linha em
  `progression.mission_progress` a missão que já abriu.
- `openNextMission` abre a próxima só se não houver outra aberta. Roda ao
  resgatar e no `initProgress` (quem terminou o caminho antigo volta a ter
  missão).
- `missionUnlockLevel(goal)` diz o nível que libera a meta. O teste do caminho
  (`mission-requirements.test.ts`) garante que nenhuma missão pede algo de
  nível maior que o certo até ali: se falhar, corrija o catálogo, não o teste.
- `progression.event_tallies` guarda o total de cada evento desde o começo
  (por tipo e assunto: receita, tipo de móvel), haja ou não missão ativa.
- Metas por evento leem esses totais: o que foi feito antes de a missão abrir
  conta, e ela pode abrir já concluída (o `recordEvents` depois do resgate avalia);
  `cook_variety` conta receitas distintas já servidas;
  `reach_level` e `expand_cafe` espelham `WorldFacts` (avaliados mesmo sem
  eventos). Progresso é limitado ao alvo e nunca diminui.
- Concluída (`completed_at`) → aguarda resgate manual. Resgatada
  (`claimed_at`) → sai da view.
- `initProgress` é idempotente e roda antes dos locks: só insere linhas que
  faltam, nunca trava nem atualiza. Por isso não avalia a missão que abriu:
  o `play` chama `recordEvents` em toda ação, depois do lock e da sync.

## API pública

Server (`@/modules/progression`): `progression(db)` →
- `initProgress({ playerId, now }): Promise<void>`
- `grantXp({ playerId, amount, now }): Promise<{ xp, level, levelsGained: { level, reward: { coins, premium } }[] }>`
- `recordEvents({ playerId, events: ProgressEvent[], facts: WorldFacts, now }): Promise<{ completedMissionKeys }>`
- `claimMission({ playerId, missionKey, now }): Promise<{ reward: { coins, premium, xp } }>`
- `getProgressView(playerId): Promise<ProgressView>`
- `listLevels(playerIds): Promise<PlayerLevel[]>` (só quem tem progresso; usado na lista de vizinhos)

Client (`@/modules/progression/client`): tipos (`ProgressView`,
`MissionView`, `ProgressEvent`, `WorldFacts`, `XpGain`), `levelForXp`, `missionUnlockLevel`,
`messages`, componentes `XpBar`, `MissionsPanel` e `MissionReward` (apresentacionais, sem
fetch: ações chegam por props).

## Erros (`DomainError`)

`progression.invalid_xp`, `progression.not_initialized`,
`progression.unknown_mission`, `progression.mission_not_completed`,
`progression.mission_already_claimed`. Código novo → `domain/errors.ts` e
`ui/messages.ts`.

## O que este módulo NÃO faz (é do `play`)

- Não paga recompensas: `grantXp` só informa `levelsGained` e
  `claimMission` só devolve `reward`. O `play` credita moedas/premium no
  `economy`, chama `grantXp(reward.xp)` e depois `recordEvents` (eventos
  vazios + fatos atuais) para avaliar metas de nível e a missão recém-aberta.
- Não descobre fatos do mundo: o `play` monta `WorldFacts` (nível, tier de
  ampliação do `cafe`) e converte ações de outros módulos em `ProgressEvent`.
- Não abre transação; `grantXp` trava a linha (`for update`) do jogador.
