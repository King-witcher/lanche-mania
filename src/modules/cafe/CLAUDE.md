# Módulo `cafe`: layout da lanchonete

Dono da **grade** (tier de ampliação → tamanho), dos **móveis posicionados**
(posição e rotação), do **nome** da lanchonete, do **piso, parede e porta** aplicados e das **superfícies
compradas**. Regras do jogo: GDD seções 6 (lugares/decoração) e 8.

## Invariantes

- A grade é quadrada (`size × size`, via `EXPANSIONS[tier].size`). Ampliar
  só aumenta o tier; os móveis mantêm as coordenadas.
- `(x, y)` é o tile do canto superior esquerdo. O móvel ocupa
  `footprint(móvel, rotação)`: 90/270 trocam `width`/`depth`.
- Nenhum móvel sai da grade nem se sobrepõe a outro (`canPlace`). Mover
  ignora o próprio item (`ignoreItemId`).
- **Enfeite de parede** (`wall_decor`, `domain/wall.ts`): `(x, y)` é a casa ao pé
  da parede e a rotação diz qual parede: 0 = direita (`y = 0`), 90 = esquerda
  (`x = 0`); 180 e 270 não existem. Não ocupa o chão (`occupiedCells` devolve
  vazio), só colide com outro enfeite da mesma parede e não cobre a porta
  (`doorCell`). Ampliar leva a porta para casas novas, então nunca cai sobre um enfeite.
- Lugar (`seating`, `countSeats`, GDD §6) = cadeira virada para uma mesa
  que ela toca (`FACING` por rotação) e com passagem: uma casa livre ao lado
  da cadeira ou da mesa alcançável, só por casas livres, a partir de uma casa
  ao lado de um balcão. Precisa do `size` da grade. Cada cadeira conta uma
  vez; `seating` também diz o motivo (`no_table`, `not_facing`, `no_access`)
  e a casa de onde o garçom serve (a cena usa a mesma conta).
- **Decoração** (`roomDecor`, `domain/decor.ts`): em pontos inteiros. Cada peça que não é a simples do começo (`isStartingPiece`, do catálogo) soma os de `DECOR_POINTS`
  do seu grupo, até `decorLimits(size)`. Quanto vale cada peça (simples, troféu, de evento ou comum) está só em `decorWorth` (`domain/decor-worth.ts`): a sala, a loja e o cartão do móvel usam a mesma conta. A escala é fina para uma cadeira sozinha valer um número inteiro. **Nunca depende do preço nem do estilo**: peça nova
  no catálogo não ganha nota nenhuma. Quem transforma os pontos em clientes e gorjeta é o `dining`.
- `completeSets` (`domain/decor-sets.ts`): conjuntos (`DECOR_SETS` do catálogo) com todas as peças na sala. Cada um vale mais um enfeite, dentro do limite.
- **Baú** (`cafe.stored_furniture`): peças do jogador fora da sala, só chave e
  quantidade (a peça volta com outro id). `storeItem` segue as regras de `removeItem`;
  `placeStoredItem` não checa nível. `takeStoredItems` (venda) exige a quantidade que o jogador viu: a fila repete pedido sem resposta, e sem isso venderia duas vezes. Guardado não conta em `seats` nem na decoração.
- **Limite por sala** (`domain/room-limits.ts`): `placeItem` e `placeStoredItem` recusam mais um (`cafe.too_many_*`) contando só a sala, nunca o baú. Recebem `maxChairs`, que
  depende dos garçons. Com `replacesId` (cadeira ou mesa solta em cima de outra, `replacedBy`), a antiga vai para o baú e o limite não vale, porque a sala não cresce.
- **Lembrança** (presente de um vizinho, GDD §12): nunca é comprada (`ensureForSale`). Entra só no baú, por `addToChest`, em qualquer nível.
- **Troféu** (`TROPHIES`, GDD §8): também nunca é comprado, e `ensureMayLeaveForGood` recusa vender ou jogar fora (`removeItem` e `takeStoredItems`). `storeItem` pode.
  Cada um diferente decora além do limite (`TROPHY_POINTS`).
- Superfície é comprada uma vez (`cafe.owned_surfaces`) e aplicada à
  vontade; aplicar exige posse e troca o piso, a parede ou a porta conforme o `kind`.
- **Cores** (`color` no catálogo): cada cor tem chave própria, que é a gravada no móvel ou como piso/parede em uso. `cafe.owned_surfaces` guarda a chave
  de cada cor comprada: `ownsSurface` é desta cor, `ownsSurfaceInSomeColor` é da peça. O preço sai de `surfacePriceFor` (as outras cores custam uma parte). Para comparar com a loja, passe por `shopKeyOf`. A cor de um móvel
  se escolhe na compra e não muda depois.
- Regras de nível: o caso de uso recebe `playerLevel` e compara com o
  `unlockLevel` do catálogo (`cafe.locked_by_level`).
- **Peça de evento** (`domain/event-sale.ts`): comprar exige que o evento esteja aberto em `now` (`cafe.event_over`). Quem já tem a peça a
  guarda, tira do baú e aplica quando quiser. Durante o evento, cada peça diferente decora além do limite da sala. Por isso `roomDecor` recebe o `now`, e
  `getRoomView` não traz a decoração: quem a soma é o `play` (`cafeViewOf`).
- O último fogão e o último balcão não podem ser removidos
  (`ensureNotLastAppliance`): os extras têm nível mínimo, e sem eles o
  jogador novo ficaria preso.
- `upgradeStove` troca a `furniture_key` do fogão no lugar, com o mesmo id (o prato continua nele).
  Recebe o `toLevel` que o jogador confirmou e recusa outro. Fogão evoluído nunca é comprado pronto (`ensureForSale`).
- `swapPieces` troca, no lugar e com o mesmo id (a comida fica), mesa, cadeira, balcão ou fogão por outro modelo ou cor (`swapsOf`, do catálogo): uma peça
  (`quantity` 1) ou todas as iguais. O fogão mantém o nível. O pedido leva o `fromKey` e a quantidade que o jogador viu: repetido, atrasado ou
  com a sala mudada, é recusado. O `price` é o total, e fica negativo quando as novas custam menos do que as atuais devolvem.
- **Conforto da casa** (`comfortLevel`, `domain/comfort.ts`): 0 até a primeira compra; `improveComfort` recebe o `toLevel` que o jogador confirmou, e um toque
  repetido não compra o seguinte. Quanto vale, o `dining` decide.
- **Nome** (`domain/cafe-name.ts`): até `CAFE_NAME_MAX_LENGTH`; vazio vira `null`, e quem mostra decide o texto (`cafeTitle`, no `play`).
- **Andar** (`domain/walking.ts`): caminhos entre casas livres (`walkPath`), sempre com casas vizinhas. A rua é `x < 0`,
  e só se entra pela casa da porta. Servidor e cena usam a mesma conta: mudar aqui muda onde o visitante pode chegar.
- `createCafe` é idempotente (`on conflict do nothing`). `hasCafe` não trava nem lembra a resposta: é a única leitura que pode vir antes do `lockCafe`.

## API pública

Server (`@/modules/cafe`): `cafe(db)` →
`hasCafe`, `createCafe`, `lockCafe`, `placeItem`, `moveItem`, `removeItem`, `storeItem`, `placeStoredItem`, `addToChest`, `takeStoredItems`, `upgradeStove`, `swapPieces`, `expand`, `improveComfort`,
`acquireSurface`, `applySurface`, `rename`, `listNames`, `getRoomView`. Tipos: `RoomView`, `CafeView` (com a decoração),
`PlacedItemView` e os inputs/resultados.

Client (`@/modules/cafe/client`): `footprint`, `occupiedCells`, `isInside`,
`canPlace`, `countSeats`, `roomLimitOf`, `isRoomFullOf`, `replacedBy`, `seating` (status de cada cadeira e motivo), `roomDecor`, `DECOR_GROUPS`, `DECOR_POINTS`, `decorGroupOf`, `decorWorth`, `EVENT_POINTS`, `completeSets`, `doorCell`, `isWallPiece`, `onOtherWall`, `ownsSurface`, `ownsSurfaceInSomeColor`, `surfacePriceFor`, `WALL_ROTATIONS`, `FACING` (para onde a cadeira olha), `ROTATIONS`, `isRotation`, `walkPath`, `blockedCells`, `cellsAround` (mesa cercada pelas próprias cadeiras: vale parar ao lado delas), `reachableCells`, `entranceCells`, `streetCell`, `CAFE_NAME_MAX_LENGTH`, tipos de
view e `messages` (pt-BR por código de erro).

## Erros (`DomainError`)

`cafe.not_found`, `cafe.item_not_found`, `cafe.unknown_furniture`,
`cafe.unknown_surface`, `cafe.unknown_tier`, `cafe.out_of_bounds`,
`cafe.overlap`, `cafe.too_many_chairs`, `cafe.too_many_tables`, `cafe.too_many_counters`, `cafe.too_many_stoves`, `cafe.not_on_wall`, `cafe.on_door`, `cafe.locked_by_level`, `cafe.max_size`, `cafe.max_comfort`, `cafe.comfort_changed`,
`cafe.surface_owned`, `cafe.surface_not_owned`, `cafe.last_stove`,
`cafe.last_counter`, `cafe.not_in_chest`, `cafe.chest_changed`, `cafe.not_for_sale`, `cafe.stays_forever`, `cafe.event_over`, `cafe.not_upgradable`, `cafe.not_swappable`, `cafe.stove_changed`, `cafe.name_too_long`, `cafe.unreachable`. Ao criar um código novo,
adicione a mensagem em `ui/messages.ts`.

## O que este módulo NÃO faz (é do `play`)

- Não cobra nem reembolsa: `expand`, `upgradeStove`, `swapPieces` e `acquireSurface` devolvem o preço;
  `placeItem` não sabe o preço; o reembolso de 50% na venda é do `play`.
- Não conhece fogões/balcões em uso: antes de `removeItem`/`storeItem`, o `play`
  tira o móvel do `kitchen` (que recusa um com comida), e registra fogões/balcões
  no `kitchen` com os itens devolvidos por `createCafe`/`placeItem`/`placeStoredItem`.
- Não lê nível/XP: recebe `playerLevel` no input.
- Não abre transação: `lockCafe` (`select ... for update`) é chamado pelo
  `play` no início de cada ação, com o `db` da transação.
