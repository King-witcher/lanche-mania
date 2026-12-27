# Visita e presença (GDD §12)

A tela da visita: [ui/visit](../../ui/visit/CLAUDE.md). Limites e registro: módulo [`social`](../../../social/CLAUDE.md).

## Os três caminhos

| O que o visitante faz | Por onde | Locks |
|---|---|---|
| Só olha (página, sync de 15 s) | `lookAtCafe` | Nenhum: transação só de leitura, com `peekWorld` |
| Age na lanchonete do dono (pedir, ajudar, limpar, avaliar) | `runNeighborAction` | Os dois, por `player_id` (`initAndLock`) |
| Age sem tocar nela (favoritar, carta, presente) | `actDuringVisit` | Só o do visitante, sem sync: `work` não pode depender da cozinha nem do salão dele |

- O dono nunca espera por quem olha, nem quem olha por ele. Gravar em `lookAtCafe` dá erro. Quem chega por um link sem nunca ter jogado ganha a
  lanchonete em uma transação à parte, antes de olhar.
- **A ação simula só o salão do dono**, antes de mexer nos balcões: senão a próxima simulação refaria o passado sem o que o visitante comeu. O salão do
  visitante fica como está, para o resumo da ausência aparecer quando ele voltar para casa.
- Os casos de uso recebem `NeighborContext { visitor, host, hostUser }`. Avisos do dono gerados na ação se perdem: ele vê o registro do `social` no
  próximo snapshot (`announceNeighborActions`, que marca como visto).
- **Quem garante o lugar é o servidor**: ação nova que depende de onde o visitante está começa por `ensureBeside`, `ensureAt` ou `ensureSeated`.
- Toda ajuda é paga por `rewardHelp`, que conta no limite. Carta, presente e favorito exigem `ensureHasCafe`.
- Carta e presente não dependem do lugar do visitante: vão pelo correio.

## Presença (`/play/presence`)

- `runPresence` responde a cada segundo quem está na lanchonete, o dono inclusive. Sem transação nem lock, porque só escreve a linha do próprio jogador em `social.visits`:
  nada nela pode gravar o jogo de alguém.
- O servidor calcula o caminho (`findWay`) e guarda a hora de início; a posição sai dessa conta em qualquer lado.
- **O dono que não está jogando** (`domain/owner-spot.ts`) fica parado: andar pareceria que ele está jogando agora. Não tem linha em `social.visits`: só
  a tela da visita e a foto do link o põem ali. `PresenceView.isHostOut`: ele está em outra lanchonete.

- `listPeople` só devolve frases de quem está lá. As que o dono ainda não leu, só ele recebe, por mais antigas que sejam.

## Vizinhos do jogo (`../residents/`)

- `NeighborView.isResident`: o `id` não é uuid e não existe no banco, então nenhuma ação os aceita, menos `orderAtResident` e a presença (andar e falar). Só o visitante é gravado.
- A cozinha e o salão saem do relógio (`domain/resident-day.ts`): todos veem o mesmo, e nada é simulado.
- O `cityLot` deles começa em `CITY_LOTS`, depois dos lotes dos jogadores.
